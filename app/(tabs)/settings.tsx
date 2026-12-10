import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Switch,
  TouchableOpacity,
  Alert,
  Platform,
  Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors, { AppColors } from '@/constants/Colors';
import { useTrackingStatus } from '@/src/hooks/useTrackingStatus';
import { useDatabase } from '@/src/database/provider';
import { deleteAllData, exportAllData } from '@/src/database/queries';
import { haptic } from '@/src/utils/haptics';
import Constants from 'expo-constants';

type AccuracyLevel = 'high' | 'balanced' | 'low';

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { settings, isActive, toggleTracking, updateSettings } = useTrackingStatus();
  const { db } = useDatabase();
  const [exporting, setExporting] = useState(false);

  const handleToggleTracking = useCallback(async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Not Available', 'Background tracking is only available on mobile devices.');
      return;
    }
    haptic.medium();
    await toggleTracking();
  }, [toggleTracking]);

  const handleAccuracyChange = useCallback(async () => {
    haptic.selection();
    const options: AccuracyLevel[] = ['high', 'balanced', 'low'];
    const currentIdx = options.indexOf(settings.accuracy);
    const next = options[(currentIdx + 1) % options.length];
    await updateSettings({ accuracy: next });
  }, [settings.accuracy, updateSettings]);

  const handleRetentionChange = useCallback(async () => {
    haptic.selection();
    const options: number[] = [30, 60, 90, 180, 365];
    const currentIdx = options.indexOf(settings.retentionDays);
    const next = options[(currentIdx + 1) % options.length];
    await updateSettings({ retentionDays: next });
  }, [settings.retentionDays, updateSettings]);

  const handleExport = useCallback(async () => {
    if (!db) return;
    haptic.light();
    setExporting(true);
    try {
      const data = await exportAllData(db);
      const json = JSON.stringify(data, null, 2);
      if (Platform.OS === 'web') {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `localapp-export-${new Date().toISOString().split('T')[0]
}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({
          message: json,
          title: 'LocalApp Data Export',
        });
      }
      haptic.success();
    } catch (e) {
      Alert.alert('Export Failed', 'Could not export data. Please try again.');
    }
    setExporting(false);
  }, [db]);

  const handleClearData = useCallback(() => {
    haptic.medium();
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your location history, visits, and trips. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            if (!db) return;
            await deleteAllData(db);
            haptic.success();
            Alert.alert('Done', 'All data has been deleted.');
          },
        },
      ]
    );
  }, [db]);

  const accuracyLabels: Record<AccuracyLevel, string> = {
    high: 'High (best accuracy, more battery)',
    balanced: 'Balanced',
    low: 'Low (saves battery)',
  };

  const sectionStyle = [
    styles.section,
    {
      backgroundColor: theme.card,
      borderColor: isDark ? 'rgba(255,255,255,0.06)' : theme.cardBorder,
    },
  ];

  const dividerStyle = [
    styles.divider,
    { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : theme.border },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: theme.text }]}>Settings</Text>

      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>TRACKING</Text>
      <View style={sectionStyle}>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: AppColors.primary + '15' }]}>
              <FontAwesome name="location-arrow" size={16} color={AppColors.primary} />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                Background Tracking
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                {isActive ? 'Currently active' : 'Paused'}
              </Text>
            </View>
          </View>
          <Switch
            value={isActive}
            onValueChange={handleToggleTracking}
            trackColor={{
              false: isDark ? '#334155' : AppColors.gray300,
              true: AppColors.primary + '60',
            }}
            thumbColor={isActive ? AppColors.primaryLight : isDark ? '#64748B' : AppColors.gray400}
          />
        </View>

        <View style={dividerStyle} />

        <TouchableOpacity
          style={styles.settingRow}
          onPress={handleAccuracyChange}
          activeOpacity={0.6}
        >
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: AppColors.walking + '15' }]}>
              <FontAwesome name="bullseye" size={16} color={AppColors.walking} />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>Accuracy</Text>
              <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                {accuracyLabels[settings.accuracy]}
              </Text>
            </View>
          </View>
          <FontAwesome name="chevron-right" size={12} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>DATA</Text>
      <View style={sectionStyle}>
        <TouchableOpacity
          style={styles.settingRow}
          onPress={handleRetentionChange}
          activeOpacity={0.6}
        >
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: AppColors.driving + '15' }]}>
              <FontAwesome name="calendar" size={16} color={AppColors.driving} />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>Data Retention</Text>
              <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                Keep data for {settings.retentionDays} days
              </Text>
            </View>
          </View>
          <FontAwesome name="chevron-right" size={12} color={theme.textSecondary} />
        </TouchableOpacity>

        <View style={dividerStyle} />

        <TouchableOpacity
          style={styles.settingRow}
          onPress={handleExport}
          disabled={exporting}
          activeOpacity={0.6}
        >
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: AppColors.primary + '15' }]}>
              <FontAwesome name="download" size={16} color={AppColors.primary} />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                {exporting ? 'Exporting...' : 'Export Data'}
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                Save as JSON file
              </Text>
            </View>
          </View>
          <FontAwesome name="chevron-right" size={12} color={theme.textSecondary} />
        </TouchableOpacity>

        <View style={dividerStyle} />

        <TouchableOpacity
          style={styles.settingRow}
          onPress={handleClearData}
          activeOpacity={0.6}
        >
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: AppColors.error + '15' }]}>
              <FontAwesome name="trash-o" size={16} color={AppColors.error} />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: AppColors.error }]}>
                Clear All Data
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                Delete all stored location data
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>ABOUT</Text>
      <View style={sectionStyle}>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : AppColors.gray50 },
              ]}
            >
              <FontAwesome name="info-circle" size={16} color={AppColors.gray400} />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>LocalApp</Text>
              <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                Version {Constants.expoConfig?.version ?? '1.0.0'}
              </Text>
            </View>
          </View>
        </View>

        <View style={dividerStyle} />

        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: AppColors.success + '15' }]}>
              <FontAwesome name="shield" size={16} color={AppColors.success} />
            </View>
            <View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>Privacy</Text>
              <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                All data is stored locally on your device
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
    marginTop: 20,
    marginLeft: 4,
  },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  settingDesc: {
    fontSize: 12,
    marginTop: 2,
    maxWidth: 240,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 62,
  },
  footer: {
    height: 40,
  },
});
