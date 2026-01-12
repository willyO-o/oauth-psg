import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useAuth } from '../context/AuthContext';
import { qrAuthService } from '../services/qrAuthService';
import { io } from 'socket.io-client';
import { backendConfig } from '../config/keycloak.config';

export default function QRWebLoginScreen({ navigation }) {
  const { getAccessToken } = useAuth();
  const [qrData, setQrData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState('waiting'); // waiting, scanned, confirmed, rejected, expired
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    generateQR();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  const generateQR = async () => {
    try {
      setIsLoading(true);
      const token = await getAccessToken();

      if (!token) {
        Alert.alert('Error', 'No se pudo obtener el token de autenticación');
        navigation.goBack();
        return;
      }

      const data = await qrAuthService.generateQRCode(token);
      setQrData(data);

      // Conectar al WebSocket para recibir actualizaciones en tiempo real
      const newSocket = io(backendConfig.socketURL, {
        auth: {
          token: token,
        },
      });

      newSocket.on('connect', () => {
        console.log('Conectado al WebSocket');
        newSocket.emit('subscribe-qr', data.qrId);
      });

      newSocket.on('qr-scanned', () => {
        setStatus('scanned');
      });

      newSocket.on('qr-confirmed', () => {
        setStatus('confirmed');
        setTimeout(() => {
          Alert.alert(
            '¡Éxito!',
            'El login web se ha completado correctamente',
            [{ text: 'OK', onPress: () => navigation.goBack() }]
          );
        }, 1000);
      });

      newSocket.on('qr-rejected', () => {
        setStatus('rejected');
        setTimeout(() => {
          Alert.alert(
            'Rechazado',
            'El login web ha sido rechazado',
            [{ text: 'OK', onPress: () => navigation.goBack() }]
          );
        }, 1000);
      });

      newSocket.on('qr-expired', () => {
        setStatus('expired');
        Alert.alert(
          'Código Expirado',
          'El código QR ha expirado. ¿Deseas generar uno nuevo?',
          [
            { text: 'No', onPress: () => navigation.goBack() },
            { text: 'Sí', onPress: () => generateQR() },
          ]
        );
      });

      setSocket(newSocket);
    } catch (error) {
      console.error('Error al generar QR:', error);
      Alert.alert(
        'Error',
        'No se pudo generar el código QR. Por favor, intenta nuevamente.'
      );
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    if (socket) {
      socket.disconnect();
    }
    setStatus('waiting');
    setQrData(null);
    generateQR();
  };

  const getStatusInfo = () => {
    switch (status) {
      case 'waiting':
        return {
          title: 'Esperando escaneo',
          description: 'Escanea este código QR desde la aplicación web',
          color: '#3498db',
          icon: '📱',
        };
      case 'scanned':
        return {
          title: 'QR Escaneado',
          description: 'La aplicación web está esperando confirmación',
          color: '#f39c12',
          icon: '⏳',
        };
      case 'confirmed':
        return {
          title: '¡Confirmado!',
          description: 'El login web se ha completado exitosamente',
          color: '#2ecc71',
          icon: '✅',
        };
      case 'rejected':
        return {
          title: 'Rechazado',
          description: 'Has rechazado el inicio de sesión',
          color: '#e74c3c',
          icon: '❌',
        };
      case 'expired':
        return {
          title: 'Expirado',
          description: 'El código QR ha expirado',
          color: '#95a5a6',
          icon: '⏰',
        };
      default:
        return {
          title: 'Desconocido',
          description: '',
          color: '#95a5a6',
          icon: '❓',
        };
    }
  };

  const statusInfo = getStatusInfo();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e94560" />
          <Text style={styles.loadingText}>Generando código QR...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <View style={styles.statusContainer}>
          <Text style={styles.statusIcon}>{statusInfo.icon}</Text>
          <Text style={styles.statusTitle}>{statusInfo.title}</Text>
          <Text style={styles.statusDescription}>{statusInfo.description}</Text>
        </View>

        {qrData && status !== 'expired' && status !== 'confirmed' && (
          <View style={styles.qrContainer}>
            <View style={styles.qrWrapper}>
              <QRCode
                value={qrData.qrCode}
                size={250}
                backgroundColor="white"
                color="black"
              />
            </View>
            <Text style={styles.qrInfo}>
              Válido por {Math.floor(qrData.expiresIn / 60)} minutos
            </Text>
          </View>
        )}

        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>Instrucciones:</Text>
          <InstructionStep
            number="1"
            text="Abre la aplicación web en tu navegador"
          />
          <InstructionStep
            number="2"
            text="Haz clic en 'Iniciar sesión con QR'"
          />
          <InstructionStep
            number="3"
            text="Escanea este código QR con tu cámara"
          />
          <InstructionStep
            number="4"
            text="Tu sesión se iniciará automáticamente"
          />
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
        >
          <Text style={styles.refreshButtonText}>🔄 Generar Nuevo Código</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const InstructionStep = ({ number, text }) => (
  <View style={styles.instructionStep}>
    <View style={styles.stepNumber}>
      <Text style={styles.stepNumberText}>{number}</Text>
    </View>
    <Text style={styles.stepText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 16,
    marginTop: 16,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  statusIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  statusDescription: {
    fontSize: 14,
    color: '#a8a8a8',
    textAlign: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  qrWrapper: {
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  qrInfo: {
    fontSize: 12,
    color: '#a8a8a8',
    marginTop: 12,
  },
  instructionsContainer: {
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#16213e',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e94560',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#a8a8a8',
  },
  refreshButton: {
    backgroundColor: '#0f3460',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e94560',
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a8a8a8',
  },
  cancelButtonText: {
    color: '#a8a8a8',
    fontSize: 16,
    fontWeight: '600',
  },
});
