import { Capacitor } from '@capacitor/core';
import { HealthFitness } from '@capacitor/health-fitness';

export interface HealthConnectStatus {
  available: boolean;
  platform: string;
  reason?: string;
}

export interface StepReadResult {
  steps: number;
  success: boolean;
  error?: string;
}

/**
 * Check whether Health Connect can be used.
 */
export async function checkHealthConnectAvailability(): Promise<HealthConnectStatus> {
  const platform = Capacitor.getPlatform();
  const isNative = Capacitor.isNativePlatform();

  if (!isNative || platform !== 'android') {
    return {
      available: false,
      platform,
      reason:
        'Health Connect is only supported on Android native devices.'
    };
  }

  return {
    available: true,
    platform: 'android',
    reason: 'Health Connect plugin is available.'
  };
}

/**
 * Request permission to READ step data.
 */
export async function requestStepPermission(): Promise<boolean> {
  const status = await checkHealthConnectAvailability();

  if (!status.available) {
    console.warn(
      '⚠️ Health Connect unavailable:',
      status.reason
    );
    return false;
  }

  try {
    console.log(
      '🔄 Requesting Health Connect STEP read permission...'
    );

    await HealthFitness.requestHealthPermissions({
      customPermissions: JSON.stringify([
        {
          Variable: 'STEPS',
          AccessType: 'READ'
        }
      ]),

      allVariables: JSON.stringify({
        IsActive: false,
        AccessType: 'READ'
      }),

      fitnessVariables: JSON.stringify({
        IsActive: true,
        AccessType: 'READ'
      }),

      healthVariables: JSON.stringify({
        IsActive: false,
        AccessType: 'READ'
      }),

      profileVariables: JSON.stringify({
        IsActive: false,
        AccessType: 'READ'
      }),

      workoutVariables: JSON.stringify({
        IsActive: false,
        AccessType: 'READ'
      })
    });

    console.log(
      '✅ Health Connect permission request finished.'
    );

    return true;
  } catch (error: any) {
    console.error(
      '❌ Health Connect permission request failed:',
      error
    );

    return false;
  }
}

/**
 * Read today's total steps from Health Connect.
 */
export async function readTodaySteps(): Promise<StepReadResult> {
  const status = await checkHealthConnectAvailability();

  if (!status.available) {
    return {
      steps: 0,
      success: false,
      error:
        status.reason ||
        'Health Connect is not available.'
    };
  }

  try {
    const now = new Date();

    /**
     * Start of today in local device time.
     */
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0
    );

    /**
     * Convert Date to ISO format.
     */
    const toISO = (date: Date) => {
      return date.toISOString().split('.')[0] + 'Z';
    };

    const startDate = toISO(startOfDay);
    const endDate = toISO(now);

    console.log(
      '🔄 Reading Health Connect steps:',
      startDate,
      '→',
      endDate
    );

    const queryParams = {
      Variable: 'STEPS',
      StartDate: startDate,
      EndDate: endDate,
      TimeUnit: 'DAY',
      OperationType: 'SUM',
      TimeUnitLength: 1,
      AdvancedQueryReturnType: 'ALL_DATA',
      AdvancedQueryResultType: 'RAW_DATA'
    };

    const response = await HealthFitness.getData({
      parameters: JSON.stringify(queryParams)
    });

    console.log(
      '📊 Raw Health Connect response:',
      response?.results
    );

    if (!response?.results) {
      return {
        steps: 0,
        success: true
      };
    }

    let parsedResults: any;

    try {
      parsedResults =
        typeof response.results === 'string'
          ? JSON.parse(response.results)
          : response.results;
    } catch (parseError) {
      console.error(
        '❌ Failed to parse Health Connect response:',
        parseError
      );

      return {
        steps: 0,
        success: false,
        error: 'Invalid response from Health Connect.'
      };
    }

    console.log(
      '📊 Parsed Health Connect data:',
      JSON.stringify(parsedResults, null, 2)
    );

    /**
     * Extract numeric value from different possible
     * response structures.
     */
    const extractValue = (obj: any): number => {
      if (typeof obj === 'number') {
        return obj;
      }

      if (typeof obj === 'string') {
        const value = Number(obj);
        return Number.isFinite(value) ? value : 0;
      }

      if (!obj || typeof obj !== 'object') {
        return 0;
      }

      const possibleValues = [
        obj.value,
        obj.val,
        obj.valueSum,
        obj.steps,
        obj.count,
        obj.total,
        obj.sum,
        obj.amount
      ];

      for (const value of possibleValues) {
        if (typeof value === 'number') {
          return value;
        }

        if (typeof value === 'string') {
          const parsed = Number(value);

          if (Number.isFinite(parsed)) {
            return parsed;
          }
        }
      }

      return 0;
    };

    let totalSteps = 0;

    /**
     * Case 1: response is an array.
     */
    if (Array.isArray(parsedResults)) {
      for (const item of parsedResults) {
        totalSteps += extractValue(item);

        if (Array.isArray(item?.values)) {
          for (const value of item.values) {
            totalSteps += extractValue(value);
          }
        }
      }
    }

    /**
     * Case 2: response is an object.
     */
    else if (
      typeof parsedResults === 'object' &&
      parsedResults !== null
    ) {
      totalSteps += extractValue(parsedResults);

      if (Array.isArray(parsedResults.results)) {
        for (const item of parsedResults.results) {
          totalSteps += extractValue(item);
        }
      }

      if (Array.isArray(parsedResults.data)) {
        for (const item of parsedResults.data) {
          totalSteps += extractValue(item);
        }
      }

      if (Array.isArray(parsedResults.values)) {
        for (const item of parsedResults.values) {
          totalSteps += extractValue(item);
        }
      }
    }

    const finalSteps = Math.max(
      0,
      Math.round(totalSteps)
    );

    console.log(
      `✅ Today's Health Connect steps: ${finalSteps}`
    );

    return {
      steps: finalSteps,
      success: true
    };
  } catch (error: any) {
    console.error(
      '❌ Failed to read steps from Health Connect:',
      error
    );

    return {
      steps: 0,
      success: false,
      error:
        error?.message ||
        'Failed to read steps from Health Connect.'
    };
  }
}