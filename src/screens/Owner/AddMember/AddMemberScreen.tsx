import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, TextInput, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Owner, MemberType, PaymentType } from '../../../types';
import { OwnerDB, StaffDB, MemberTypeDB } from '../../../services/local/database';
import { COLORS, SPACING, RADIUS, typography, FONT_SIZE } from '../../../theme';
import VectorIcons from '../../../assets/VectorIcons';
import AppInput from '../../../components/common/AppInput';
import GradientButton from '../../../components/common/GradientButton';
import { useToast } from '../../../components/common/Toast';
import AppIcon, { ROLE_ICON_OPTIONS, type IconName } from '../../../components/common/AppIcon';

const DEFAULT_ROLE = 'staff';

const AddMemberScreen = ({ navigation }: any) => {
  const { showToast } = useToast();

  const [owner, setOwner]         = useState<Owner | null>(null);
  const [memberTypes, setMemberTypes] = useState<MemberType[]>([]);
  const [name,        setName]        = useState('');
  const [phone,       setPhone]       = useState('');
  const [dailyWage,   setDailyWage]   = useState('');
  const [staffType,   setStaffType]   = useState(DEFAULT_ROLE);
  const [paymentType, setPaymentType] = useState<PaymentType>('daily');
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [submitting,  setSubmitting]  = useState(false);

  const [dropdownOpen,    setDropdownOpen]    = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoleName,     setNewRoleName]     = useState('');
  const [newRoleIcon,     setNewRoleIcon]     = useState<IconName>(ROLE_ICON_OPTIONS[0]);

  const loadTypes = () => {
    const types = MemberTypeDB.getAll();
    setMemberTypes(types);
    if (types.length > 0 && staffType === DEFAULT_ROLE) {
      setStaffType(types[0].name);
    }
    if (types.length === 0) {
      setStaffType(DEFAULT_ROLE);
    }
  };

  useFocusEffect(useCallback(() => {
    setOwner(OwnerDB.get());
    loadTypes();
  }, []));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim())             e.name      = 'Name is required';
    if (!staffType)               e.staffType = 'Select a role';
    if (!dailyWage.trim())        e.dailyWage = 'Daily wage is required';
    if (isNaN(Number(dailyWage))) e.dailyWage = 'Enter valid amount';
    if (phone && phone.length < 10) e.phone   = 'Enter valid 10-digit phone';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = () => {
    if (!validate() || !owner) return;
    setSubmitting(true);
    try {
      StaffDB.add(owner.id, {
        name,
        phone,
        staffType,
        dailyWage:    Number(dailyWage),
        paymentType,
        weeklyOffDay: 0,
      });
      showToast(`${name} added to team`, 'success');
      navigation.goBack();
    } catch {
      showToast('Failed to add member', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateRole = () => {
    const roleName = newRoleName.trim();
    if (!roleName) return;
    MemberTypeDB.create({ name: roleName.toLowerCase(), label: roleName, icon: newRoleIcon });
    setStaffType(roleName.toLowerCase());
    setNewRoleName('');
    setNewRoleIcon(ROLE_ICON_OPTIONS[0]);
    setShowCreateModal(false);
    loadTypes();
    showToast(`Role "${roleName}" created`, 'success');
  };

  const selectedType = memberTypes.find(t => t.name === staffType);
  const selectedLabel = selectedType ? selectedType.label : (staffType === DEFAULT_ROLE ? 'Staff' : staffType);
  const selectedIcon  = (selectedType ? selectedType.icon  : 'hard-hat') as IconName;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.screenBg} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={typography.h4}>Add Team Member</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Fields */}
        <View style={styles.card}>
          <AppInput
            label="Full Name" icon="user" placeholder="Member's name"
            value={name} onChangeText={setName} error={errors.name} required
          />
          <AppInput
            label="Phone Number (Optional)" icon="smartphone" placeholder="10-digit phone"
            value={phone} onChangeText={setPhone} keyboardType="phone-pad"
            maxLength={10} error={errors.phone}
          />

          {/* Role selector */}
          <View style={{ marginBottom: SPACING.md }}>
            <Text style={[typography.label, { marginBottom: SPACING.xs }]}>Role *</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity
                style={[styles.roleDropdown, { flex: 1 }, errors.staffType && { borderColor: COLORS.error }]}
                onPress={() => setDropdownOpen(!dropdownOpen)}
                activeOpacity={0.8}
              >
                <AppIcon name={selectedIcon} size={20} color={COLORS.textPrimary} />
                <Text style={[typography.body, { flex: 1 }]}>{selectedLabel}</Text>
                <VectorIcons.AntDesignIcon
                  name={dropdownOpen ? 'up' : 'down'} size={16} color={COLORS.textMuted}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.createRoleBtn}
                onPress={() => setShowCreateModal(true)}
                activeOpacity={0.7}
              >
                <VectorIcons.AntDesignIcon name="plus" size={14} color={COLORS.primary} />
                <Text style={styles.createRoleTxt}>Create</Text>
              </TouchableOpacity>
            </View>
            {errors.staffType && <Text style={styles.errorText}>{errors.staffType}</Text>}

            {dropdownOpen && (
              <View style={styles.dropdownList}>
                {memberTypes.map(t => (
                  <TouchableOpacity
                    key={t.id}
                    style={[styles.dropdownItem, staffType === t.name && styles.dropdownItemActive]}
                    onPress={() => { setStaffType(t.name); setDropdownOpen(false); }}
                  >
                    <AppIcon name={(t.icon || 'hard-hat') as IconName} size={18} color={staffType === t.name ? COLORS.primary : COLORS.textPrimary} />
                    <Text style={[typography.body, staffType === t.name && { color: COLORS.primary, fontWeight: '600' }]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
                {memberTypes.length === 0 && (
                  <View style={styles.dropdownItem}>
                    <AppIcon name="hard-hat" size={18} color={COLORS.textPrimary} />
                    <Text style={typography.body}>Staff (Default)</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={[styles.dropdownItem, styles.createNewItem]}
                  onPress={() => { setDropdownOpen(false); setShowCreateModal(true); }}
                >
                  <VectorIcons.AntDesignIcon name="pluscircleo" size={18} color={COLORS.primary} />
                  <Text style={[typography.body, { color: COLORS.primary, fontWeight: '600' }]}>
                    Create New Role
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Payment type selector */}
          <View style={{ marginBottom: SPACING.md }}>
            <Text style={[typography.label, { marginBottom: SPACING.xs }]}>Payment Type</Text>
            <View style={styles.payTypeRow}>
              {(['daily', 'weekly', 'monthly'] as PaymentType[]).map(pt => (
                <TouchableOpacity
                  key={pt}
                  style={[styles.payTypeChip, paymentType === pt && styles.payTypeChipActive]}
                  onPress={() => setPaymentType(pt)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.payTypeLabel, paymentType === pt && styles.payTypeLabelActive]}>
                    {pt === 'daily' ? 'Daily' : pt === 'weekly' ? 'Weekly' : 'Monthly'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <AppInput
            label={paymentType === 'daily' ? 'Daily Wage' : paymentType === 'weekly' ? 'Weekly Wage' : 'Monthly Salary'}
            icon="indian-rupee"
            placeholder={paymentType === 'daily' ? 'Amount per day' : paymentType === 'weekly' ? 'Amount per week' : 'Amount per month'}
            value={dailyWage} onChangeText={setDailyWage} keyboardType="numeric"
            error={errors.dailyWage} required
          />

          {/* Info box */}
          <View style={styles.infoBox}>
            <AppIcon name="lightbulb" size={20} color={COLORS.primary} />
            <Text style={[typography.bodySmall, { flex: 1 }]}>
              All member data is saved locally on your device.
            </Text>
          </View>

          <GradientButton
            label="Add Member"
            onPress={handleAdd}
            loading={submitting}
            icon="plus"
          />
        </View>

      </ScrollView>

      {/* Create Role Modal */}
      <Modal visible={showCreateModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={[typography.h5, { marginBottom: SPACING.base }]}>Create New Role</Text>

            <Text style={[typography.label, { marginBottom: SPACING.xs }]}>Role Name</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Electrician, Painter"
              placeholderTextColor={COLORS.textMuted}
              value={newRoleName}
              onChangeText={setNewRoleName}
              autoFocus
            />

            <Text style={[typography.label, { marginBottom: SPACING.xs, marginTop: SPACING.md }]}>
              Choose Icon
            </Text>
            <View style={styles.iconGrid}>
              {ROLE_ICON_OPTIONS.map(ic => (
                <TouchableOpacity
                  key={ic}
                  style={[styles.iconBtn, newRoleIcon === ic && styles.iconBtnActive]}
                  onPress={() => setNewRoleIcon(ic)}
                >
                  <AppIcon name={ic} size={22} color={newRoleIcon === ic ? COLORS.primary : COLORS.textPrimary} />
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => { setShowCreateModal(false); setNewRoleName(''); }}
              >
                <Text style={[typography.body, { color: COLORS.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalCreateBtn, !newRoleName.trim() && { opacity: 0.5 }]}
                onPress={handleCreateRole}
                disabled={!newRoleName.trim()}
              >
                <Text style={[typography.body, { color: COLORS.textWhite, fontWeight: '600' }]}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  roleRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
  },
  roleDropdown: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.inputBg, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  createRoleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.primarySoft, borderRadius: RADIUS.md,
    paddingVertical: SPACING.md, paddingHorizontal: SPACING.md,
    borderWidth: 1, borderColor: COLORS.primary,
  },
  createRoleTxt: {
    fontSize: FONT_SIZE.sm, fontWeight: '600' as any, color: COLORS.primary,
  },
  dropdownList: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.cardBorder,
    marginTop: SPACING.xs, overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    padding: SPACING.md, borderBottomWidth: 0.5, borderBottomColor: COLORS.cardBorder,
  },
  dropdownItemActive: { backgroundColor: COLORS.primarySoft },
  createNewItem: {
    borderBottomWidth: 0, borderTopWidth: 1,
    borderTopColor: COLORS.primarySoft, backgroundColor: COLORS.infoBg,
  },
  infoBox: {
    flexDirection: 'row', gap: SPACING.sm, alignItems: 'flex-start',
    backgroundColor: COLORS.infoBg, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.base,
    borderWidth: 0.5, borderColor: COLORS.primarySoft,
  },
  errorText: { color: COLORS.error, fontSize: FONT_SIZE.xs, marginTop: SPACING.xs },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center', padding: SPACING.xl,
  },
  modalContent: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.xl,
    padding: SPACING.xl, width: '100%',
  },
  modalInput: {
    backgroundColor: COLORS.inputBg, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.cardBorder,
    fontSize: FONT_SIZE.md, color: COLORS.textPrimary,
  },
  iconGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm,
  },
  iconBtn: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.tabBg,
  },
  iconBtnActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  payTypeRow: { flexDirection: 'row', gap: SPACING.sm },
  payTypeChip: {
    flex: 1, alignItems: 'center', paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.inputBg,
  },
  payTypeChipActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  payTypeLabel: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  payTypeLabelActive: { color: COLORS.primary, fontWeight: '600' as any },
  modalActions: {
    flexDirection: 'row', justifyContent: 'flex-end', gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  modalCancelBtn: {
    paddingVertical: SPACING.sm, paddingHorizontal: SPACING.base,
  },
  modalCreateBtn: {
    paddingVertical: SPACING.sm, paddingHorizontal: SPACING.xl,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
  },
});

export default AddMemberScreen;
