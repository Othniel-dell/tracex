import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTracker } from '@/context/TrackerContext';

export function ScreenShell({
  title,
  subtitle,
  rightAction,
  children,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  const {
    colors,
    unresolvedAlertCount,
    connectionStatus,
    toggleTheme,
    themeMode,
    openMenu,
    refreshAll,
    isRefreshing,
  } = useTracker();

  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 960;
  const isCompactPhone = width < 360;
  const pathname = usePathname();

  const statusColor =
    connectionStatus === 'connected'
      ? colors.success
      : connectionStatus === 'connecting'
        ? colors.info
        : colors.danger;

  const statusLabel =
    connectionStatus === 'connected'
      ? 'LIVE'
      : connectionStatus === 'connecting'
        ? 'SYNC'
        : 'OFFLINE';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.backgroundElement,
            borderBottomColor: colors.border,
          },
        ]}>
        <View style={styles.headerLeft}>
          {!isWide && (
            <Pressable
              onPress={openMenu}
              style={[styles.iconBtn, { backgroundColor: colors.backgroundElevated }]}
              hitSlop={8}>
              <Ionicons name="menu-outline" size={21} color={colors.text} />
            </Pressable>
          )}
          <View style={styles.titleWrap}>
            <View style={styles.titleRow}>
              <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                {title}
              </Text>
              <View style={[styles.connPill, { borderColor: `${statusColor}66`, backgroundColor: `${statusColor}18` }]}>
                <View style={[styles.connDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.connText, { color: statusColor }]}>{statusLabel}</Text>
              </View>
            </View>
            {subtitle ? (
              <Text style={[styles.headerSub, { color: colors.textSecondary }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.headerRight}>
          {rightAction}

          <Pressable
            onPress={refreshAll}
            style={[styles.iconBtn, { backgroundColor: colors.backgroundElevated }]}
            hitSlop={8}>
            <Ionicons
              name={isRefreshing ? 'sync' : 'refresh-outline'}
              size={18}
              color={colors.accent}
            />
          </Pressable>

          <Pressable
            onPress={() => router.push('/alerts')}
            style={[styles.iconBtn, { backgroundColor: colors.backgroundElevated }]}
            hitSlop={8}>
            <Ionicons name="notifications-outline" size={18} color={colors.text} />
            {unresolvedAlertCount > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.danger }]}>
                <Text style={styles.badgeText}>
                  {unresolvedAlertCount > 9 ? '9+' : unresolvedAlertCount}
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            onPress={toggleTheme}
            style={[styles.iconBtn, { backgroundColor: colors.backgroundElevated }]}
            hitSlop={8}>
            <Ionicons
              name={themeMode === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={17}
              color={colors.text}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          !isWide && { paddingBottom: 92 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshAll}
            tintColor={colors.accent}
          />
        }>
        <View style={styles.innerContainer}>{children}</View>
      </ScrollView>

      {!isWide && (
        <View
          style={[
            styles.mobileTabBar,
            {
              backgroundColor: colors.backgroundElement,
              borderTopColor: colors.border,
              paddingBottom: Math.max(insets.bottom, 10),
            },
          ]}>
          {(
            [
              {
                label: 'Dashboard',
                route: '/',
                icon: 'pie-chart-outline',
                activeIcon: 'pie-chart',
              },
              {
                label: 'Live Map',
                route: '/live',
                icon: 'location-outline',
                activeIcon: 'location',
              },
              {
                label: 'Vehicles',
                route: '/vehicles',
                icon: 'car-outline',
                activeIcon: 'car',
              },
              {
                label: 'Alerts',
                route: '/alerts',
                icon: 'notifications-outline',
                activeIcon: 'notifications',
              },
            ] as const
          ).map((tab) => {
            const active =
              tab.route === '/'
                ? pathname === '/' || pathname === '/index'
                : pathname === tab.route;
            return (
              <Pressable
                key={tab.route}
                onPress={() => router.replace(tab.route)}
                style={styles.mobileTabItem}>
                <View
                  style={[
                    styles.mobileTabPill,
                    active && { backgroundColor: `${colors.accent}22` },
                  ]}>
                  <View style={styles.mobileTabIconWrap}>
                    <Ionicons
                      name={active ? tab.activeIcon : tab.icon}
                      size={isCompactPhone ? 19 : 22}
                      color={active ? colors.accent : colors.textSecondary}
                    />
                    {tab.route === '/alerts' && unresolvedAlertCount > 0 && (
                      <View style={[styles.mobileTabBadge, { backgroundColor: colors.danger }]}>
                        <Text style={styles.badgeText}>
                          {unresolvedAlertCount > 9 ? '9+' : unresolvedAlertCount}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.mobileTabLabel,
                    {
                      fontSize: isCompactPhone ? 10 : 11,
                      color: active ? colors.accent : colors.textSecondary,
                      fontWeight: active ? '800' : '600',
                    },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </SafeAreaView>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTracker();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.backgroundElement,
          borderColor: colors.border,
          shadowColor: colors.cardShadow,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function KpiTile({
  label,
  value,
  icon,
  tone = 'primary',
}: {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
}) {
  const { colors } = useTracker();
  const tint = colors[tone];
  return (
    <View
      style={[
        styles.kpiTile,
        {
          backgroundColor: colors.backgroundElement,
          borderColor: colors.border,
          borderLeftColor: tint,
        },
      ]}>
      <View style={styles.kpiTop}>
        <Text style={[styles.kpiLabel, { color: colors.textSecondary }]} numberOfLines={1}>
          {label}
        </Text>
        <View style={[styles.kpiIconWrap, { backgroundColor: `${tint}1F` }]}>
          <Ionicons name={icon} size={16} color={tint} />
        </View>
      </View>
      <Text style={[styles.kpiValue, { color: colors.text }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export function StatusBadge({
  label,
  tone = 'info',
}: {
  label: string;
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'muted';
}) {
  const { colors } = useTracker();
  const tint = tone === 'muted' ? colors.textMuted : colors[tone];
  return (
    <View
      style={[
        styles.statusBadge,
        { backgroundColor: `${tint}1F`, borderColor: `${tint}55` },
      ]}>
      <Text style={[styles.statusBadgeText, { color: tint }]}>{label}</Text>
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}) {
  const { colors } = useTracker();
  return (
    <View
      style={[
        styles.searchBox,
        {
          backgroundColor: colors.backgroundElement,
          borderColor: colors.border,
        },
      ]}>
      <Ionicons name="search-outline" size={18} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={[styles.searchInput, { color: colors.text }]}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

export function SectionTitle({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTracker();
  return (
    <View style={styles.sectionRow}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[styles.sectionAction, { color: colors.primary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon = 'cloud-outline',
  title,
  message,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
}) {
  const { colors, connectionStatus, serverUrl, refreshAll } = useTracker();
  return (
    <Card style={styles.emptyCard}>
      <Ionicons name={icon} size={30} color={colors.textMuted} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyMsg, { color: colors.textSecondary }]}>
        {connectionStatus === 'offline'
          ? `Server offline (${serverUrl}). Make sure Django is running and tap Sync.`
          : message}
      </Text>
      <Pressable
        onPress={refreshAll}
        style={[styles.emptyBtn, { backgroundColor: colors.primary }]}>
        <Ionicons name="refresh" size={15} color="#ffffff" />
        <Text style={styles.emptyBtnText}>Sync Now</Text>
      </Pressable>
    </Card>
  );
}

export function BreakdownCard({
  title,
  total,
  rows,
}: {
  title: string;
  total: number;
  rows: { label: string; count: number; color: string }[];
}) {
  const { colors } = useTracker();
  const denom = Math.max(1, total);
  return (
    <Card>
      <Text style={[styles.breakdownTitle, { color: colors.text }]}>{title}</Text>
      {rows.map((r) => {
        const pct = total > 0 ? Math.round((r.count / denom) * 100) : 0;
        return (
          <View key={r.label} style={styles.breakdownGroup}>
            <View style={styles.breakdownHeader}>
              <Text style={[styles.breakdownLabel, { color: colors.textSecondary }]}>
                {r.label}
              </Text>
              <Text style={[styles.breakdownVal, { color: colors.text }]}>
                {r.count} ({pct}%)
              </Text>
            </View>
            <View style={[styles.breakdownTrack, { backgroundColor: colors.backgroundElevated }]}>
              <View
                style={[
                  styles.breakdownFill,
                  { width: `${pct}%`, backgroundColor: r.color },
                ]}
              />
            </View>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    flexShrink: 1,
  },
  headerSub: {
    fontSize: 11,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  connPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  connDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  connText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.three,
    paddingBottom: 104,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: 14,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 10,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.14)',
      },
      default: {
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  kpiTile: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 145,
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 3,
    padding: 14,
    gap: 8,
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kpiIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptyMsg: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 4,
  },
  emptyBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  mobileTabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  mobileTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  mobileTabPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileTabIconWrap: {
    position: 'relative',
  },
  mobileTabBadge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  mobileTabLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  breakdownGroup: {
    gap: 5,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  breakdownVal: {
    fontSize: 12,
    fontWeight: '700',
  },
  breakdownTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  breakdownFill: {
    height: '100%',
    borderRadius: 4,
  },
});
