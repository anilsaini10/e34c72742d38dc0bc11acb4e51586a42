import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { MemberTypeDB } from '../../../services/local/database';
import { MemberType } from '../../../types';
import { COLORS, SPACING, RADIUS, typography, FONT_SIZE, FONT_WEIGHT } from '../../../theme';
import VectorIcons from '../../../assets/VectorIcons';
import { useToast } from '../../../components/common/Toast';
import AppIcon, { ROLE_ICON_OPTIONS, type IconName } from '../../../components/common/AppIcon';

const ManageMemberTypesScreen = ({ navigation }: any) => {
  const { showToast } = useToast();
  const [types, setTypes]     = useState<MemberType[]>([]);
  const [label, setLabel]     = useState('');
  const [icon, setIcon]       = useState<IconName>('hard-hat');
  const [adding, setAdding]   = useState(false);

  const refresh = () => setTypes(MemberTypeDB.getAll());

  useFocusEffect(useCallback(() => { refresh(); }, []));

  const handleAdd = () => {
    if (!label.trim()) return;
    try {
      MemberTypeDB.create({ name: label.trim(), label: label.trim(), icon });
      showToast(`"${label.trim()}" type added`, 'success');
      setLabel('');
      setIcon('hard-hat');
      setAdding(false);
      refresh();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Failed to add type');
    }
  };

  const handleDelete = (mt: MemberType) => {
    Alert.alert(
      'Delete Type',
      `Remove "${mt.label}"? Existing members of this type won't be affected.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => { MemberTypeDB.delete(mt.id); refresh(); showToast(`"${mt.label}" removed`, 'info'); },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.screenBg} />
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={typography.h4}>Member Types</Text>
          <TouchableOpacity onPress={() => setAdding(!adding)}>
            <VectorIcons.AntDesignIcon name={adding ? 'close' : 'plus'} size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Add form */}
        {adding && (
          <View style={styles.card}>
            <Text style={[typography.label, { marginBottom: SPACING.sm }]}>New Member Type</Text>
            <TextInput
              style={styles.input}
              placeholder="Type name (e.g. Plumber, Electrician)"
              value={label}
              onChangeText={setLabel}
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={[typography.label, { marginTop: SPACING.sm, marginBottom: SPACING.xs }]}>Choose Icon</Text>
            <View style={styles.iconRow}>
              {ROLE_ICON_OPTIONS.map(ic => (
                <TouchableOpacity
                  key={ic}
                  style={[styles.iconBtn, icon === ic && styles.iconBtnActive]}
                  onPress={() => setIcon(ic)}
                >
                  <AppIcon name={ic} size={22} color={icon === ic ? COLORS.primary : COLORS.textPrimary} />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
              <Text style={styles.addBtnText}>Add Type</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Types list */}
        <View style={styles.card}>
          {types.length === 0 ? (
            <Text style={[typography.bodySmall, { textAlign: 'center', paddingVertical: SPACING.xl }]}>
              No member types yet. Tap + to add one.
            </Text>
          ) : (
            types.map((mt, i) => (
              <View
                key={mt.id}
                style={[styles.typeRow, i < types.length - 1 && styles.typeBorder]}
              >
                <AppIcon name={(mt.icon || 'hard-hat') as IconName} size={24} color={COLORS.textPrimary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.typeName}>{mt.label}</Text>
                  <Text style={[typography.caption, { color: COLORS.textMuted }]}>{mt.name}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDelete(mt)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <VectorIcons.AntDesignIcon name="delete" size={18} color={COLORS.error} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.screenBg },
  scroll: { padding: SPACING.base },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.base,
  },
  card: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, marginBottom: SPACING.md,
  },
  input: {
    borderWidth: 1, borderColor: COLORS.cardBorder, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    fontSize: FONT_SIZE.base, color: COLORS.textPrimary,
  },
  iconRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  iconBtn: {
    width: 42, height: 42, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.tabBg, borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  iconBtnActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  addBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm, alignItems: 'center',
  },
  addBtnText: { color: COLORS.textWhite, fontWeight: FONT_WEIGHT.semibold as any, fontSize: FONT_SIZE.base },
  typeRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingVertical: SPACING.md,
  },
  typeBorder: { borderBottomWidth: 0.5, borderBottomColor: COLORS.cardBorder },
  typeName: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
});

export default ManageMemberTypesScreen;
