import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { userInfo, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  const handleQRWebLogin = () => {
    navigation.navigate('ScanQR');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {userInfo?.name?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <Text style={styles.welcomeText}>¡Bienvenido!</Text>
          <Text style={styles.userName}>{userInfo?.name || userInfo?.username}</Text>
          {userInfo?.email && (
            <Text style={styles.userEmail}>{userInfo.email}</Text>
          )}
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Acciones Rápidas</Text>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleQRWebLogin}
          >
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIcon}>�</Text>
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Escanear QR para Web</Text>
              <Text style={styles.actionDescription}>
                Escanea el código QR de la web para iniciar sesión automáticamente
              </Text>
            </View>
            <Text style={styles.actionArrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Información de Usuario</Text>
            <InfoRow label="Usuario" value={userInfo?.username || 'N/A'} />
            <InfoRow label="ID" value={userInfo?.sub?.substring(0, 20) + '...' || 'N/A'} />
            {userInfo?.roles && userInfo.roles.length > 0 && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Roles:</Text>
                <View style={styles.rolesContainer}>
                  {userInfo.roles.map((role, index) => (
                    <View key={index} style={styles.roleBadge}>
                      <Text style={styles.roleText}>{role}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const InfoRow = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#e94560',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  welcomeText: {
    fontSize: 20,
    color: '#a8a8a8',
    marginBottom: 8,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#a8a8a8',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#16213e',
  },
  actionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 12,
    color: '#a8a8a8',
  },
  actionArrow: {
    fontSize: 30,
    color: '#e94560',
    marginLeft: 8,
  },
  infoCard: {
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#16213e',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  infoRow: {
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#a8a8a8',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: '#ffffff',
  },
  rolesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  roleBadge: {
    backgroundColor: '#e94560',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  roleText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: '#16213e',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#e94560',
  },
  logoutButtonText: {
    color: '#e94560',
    fontSize: 16,
    fontWeight: '600',
  },
});
