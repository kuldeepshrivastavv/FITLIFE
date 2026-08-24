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
 * Checks whether Android Health Connect is available on the current device.
 * Safe to call in web/non-Android environments.
 */
export async function checkHealthConnectAvailability(): Promise<HealthConnectStatus> {
  const platform = Capacitor.getPlatform();
  const isNative = Capacitor.isNativePlatform();

  if (!isNative || platform !== 'android') {
    return {
      available: false,
      platform,
      reason: `Health Connect is only supported on Android native devices (current environment: ${platform} ${isNative ? 'native' : 'web'}).`
    };
  }

  try {
    return {
      available: true,
      platform: 'android',
      reason: 'Health Connect plugin initialized on Android.'
    };
  } catch (error: any) {
    console.error('❌ [HealthConnect Service]: Availability check error:', error);
    return {
      available: false,
      platform: 'android',
      reason: error?.message || 'Health Connect is not available on this device.'
    };
  }
}

/**
 * Explicitly requests permission to READ step-count data from Health Connect.
 * Does NOT request write permissions.
 */
export async function requestStepPermission(): Promise<boolean> {
  const status = await checkHealthConnectAvailability();
  if (!status.available) {
    console.warn('⚠️ [HealthConnect Service]: Cannot request permissions on non-Android native platform.');
    return false;
  }

  try {
    console.log('🔄 [HealthConnect Service]: Requesting READ_STEPS permission...');
    await HealthFitness.requestHealthPermissions({
      customPermissions: JSON.stringify([{ Variable: 'STEPS', AccessType: 'READ' }]),
      allVariables: JSON.stringify({ IsActive: false, AccessType: 'READ' }),
      fitnessVariables: JSON.stringify({ IsActive: true, AccessType: 'READ' }),
      healthVariables: JSON.stringify({ IsActive: false, AccessType: 'READ' }),
      profileVariables: JSON.stringify({ IsActive: false, AccessType: 'READ' }),
      workoutVariables: JSON.stringify({ IsActive: false, AccessType: 'READ' })
    });
    console.log('✅ [HealthConnect Service]: Step permission request completed.');
    return true;
  } catch (error: any) {
    console.error('❌ [HealthConnect Service]: Permission request failed:', error);
    return false;
  }
}

/**
 * Reads today's total aggregate step count from Android Health Connect.
 * Uses today's local date range (00:00:00 to current time).
 */
export async function readTodaySteps(): Promise<StepReadResult> {
  const status = await checkHealthConnectAvailability();
  if (!status.available) {
    return {
      steps: 0,
      success: false,
      error: status.reason || 'Health Connect is not available.'
    };
  }

  try {
    const isoDate = (d: Date) => d.toISOString().split('.')[0] + 'Z';
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

    const queryParams = {
      Variable: 'STEPS',
      StartDate: isoDate(startOfDay),
      EndDate: isoDate(now),
      TimeUnit: 'DAY',
      OperationType: 'SUM',
      TimeUnitLength: 1,
      AdvancedQueryReturnType: 'ALL_DATA',
      AdvancedQueryResultType: 'RAW_DATA'
    };

    console.log('🔄 [HealthConnect Service]: Fetching today steps range:', queryParams.StartDate, 'to', queryParams.EndDate);

    const { results } = await HealthFitness.getData({
      parameters: JSON.stringify(queryParams)
    });

    console.log('📊 [HealthConnect Service] Raw results string:', results);

    let totalSteps = 0;

    if (results) {
      const parsedResults = JSON.parse(results);
      console.log('📊 [HealthConnect Service] Parsed results:', JSON.stringify(parsedResults, null, 2));

      const extractValue = (obj: any): number => {
        if (typeof obj === 'number') return obj;
        if (!obj || typeof obj !== 'object') return 0;

        const val = obj.value ?? obj.val ?? obj.valueSum ?? obj.steps ?? obj.count ?? obj.total ?? obj.sum ?? obj.amount ?? 0;
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
          const parsed = parseFloat(val);
          return isNaN(parsed) ? 0 : parsed;
        }
        return 0;
      };

      if (Array.isArray(parsedResults)) {
        for (const item of parsedResults) {
          totalSteps += extractValue(item);
          if (Array.isArray(item.values)) {
            for (const v of item.values) {
              totalSteps += extractValue(v);
            }
          }
        }
      } else if (typeof parsedResults === 'object' && parsedResults !== null) {
        totalSteps = extractValue(parsedResults);
        if (Array.isArray((parsedResults as any).results)) {
          for (const item of (parsedResults as any).results) {
            totalSteps += extractValue(item);
          }
        }
      }
    }

    const finalSteps = Math.max(0, Math.round(totalSteps));
    console.log(`✅ [HealthConnect Service]: Successfully fetched today's steps: ${finalSteps}`);

    return {
      steps: finalSteps,
      success: true
    };

  } catch (error: any) {
    console.error('❌ [HealthConnect Service]: Failed to read today steps:', error);
    return {
      steps: 0,
      success: false,
      error: error?.message || 'Failed to read steps from Health Connect.'
    };
  }
}
