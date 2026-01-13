import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { CameraView, Camera } from 'expo-camera';
import * as SecureStore from 'expo-secure-store';
import { useAuth } from '../context/AuthContext';
import { backendConfig } from '../config/keycloak.config';
import axios from 'axios';

export default function ScanQRScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { getAccessToken } = useAuth();

  useEffect(() => {
    const getCameraPermissions = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getCameraPermissions();
  }, []);

  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned || isProcessing) {
      console.log('⚠️ Escaneo ignorado: ya hay uno en proceso');
      return;
    }

    setScanned(true);
    setIsProcessing(true);

    try {
      console.log('📷 QR escaneado:', data);
      
      // Extraer el qrId del QR escaneado
      // El QR puede contener: {"qrId":"uuid-here","url":"..."} o solo el qrId
      let qrId;
      try {
        const qrData = JSON.parse(data);
        qrId = qrData.qrId;
      } catch {
        // Si no es JSON, asumir que es el qrId directamente
        qrId = data;
      }

      if (!qrId) {
        throw new Error('QR inválido: no contiene qrId');
      }

      console.log('🔑 QR ID extraído:', qrId);

      // Obtener el token de acceso
      const token = await getAccessToken();
      
      if (!token) {
        throw new Error('No se pudo obtener el token de acceso. Por favor, inicia sesión nuevamente.');
      }

      console.log('✅ Token obtenido, marcando QR como escaneado...');

      // 1. Marcar como escaneado (este endpoint SÍ requiere autenticación)
      try {
        await axios.post(
          `${backendConfig.baseURL}/api/auth/qr/scan/${qrId}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            timeout: 5000, // 5 segundos de timeout
          }
        );
        console.log('✅ QR marcado como escaneado');
      } catch (scanError) {
        console.error('❌ Error al marcar QR como escaneado:', scanError.response?.data || scanError.message);
        
        // Si el error es 400 y el mensaje dice que ya está escaneado o expirado
        const errorMessage = scanError.response?.data?.message || '';
        if (scanError.response?.status === 400) {
          if (errorMessage.includes('expirado')) {
            throw new Error('El código QR ha expirado. Por favor, genera uno nuevo en la aplicación web.');
          } else if (errorMessage.includes('inválido')) {
            throw new Error('El código QR no es válido. Por favor, verifica que estés escaneando el QR correcto.');
          }
        }
        throw scanError;
      }

      // 2. Mostrar confirmación al usuario
      Alert.alert(
        '🔐 Iniciar sesión en web',
        '¿Deseas iniciar sesión en esta aplicación web?',
        [
          {
            text: 'Cancelar',
            onPress: async () => {
              try {
                console.log('❌ Usuario rechazó el inicio de sesión');
                await axios.post(
                  `${backendConfig.baseURL}/api/auth/qr/reject/${qrId}`,
                  {},
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  }
                );
                console.log('✅ Login QR rechazado correctamente');
              } catch (error) {
                console.error('❌ Error al rechazar:', error.response?.data || error.message);
              }
              setScanned(false);
              setIsProcessing(false);
            },
            style: 'cancel',
          },
          {
            text: 'Confirmar',
            onPress: async () => {
              try {
                console.log('✅ Usuario confirmó el inicio de sesión');
                console.log('🔑 Enviando tokens al backend...');
                
                // Obtener también el refreshToken
                const refreshToken = await SecureStore.getItemAsync('refreshToken');
                console.log('🔑 RefreshToken obtenido:', refreshToken ? 'presente' : 'ausente');
                
                // 3. Confirmar el login
                const response = await axios.post(
                  `${backendConfig.baseURL}/api/auth/qr/confirm/${qrId}`,
                  {
                    refreshToken: refreshToken, // Enviar refreshToken en el body
                  },
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  }
                );

                console.log('✅ Login QR confirmado:', response.data);

                Alert.alert(
                  '✅ Sesión iniciada',
                  'La sesión web se ha iniciado correctamente',
                  [
                    {
                      text: 'OK',
                      onPress: () => {
                        setScanned(false);
                        setIsProcessing(false);
                        navigation.goBack();
                      },
                    },
                  ]
                );
              } catch (error) {
                console.error('❌ Error al confirmar:', error);
                console.error('Error response:', error.response?.data);
                console.error('Error status:', error.response?.status);
                
                let errorMessage = 'No se pudo confirmar el inicio de sesión';
                if (error.response?.status === 401) {
                  errorMessage = 'Error de autenticación. Por favor, inicia sesión nuevamente.';
                } else if (error.response?.data?.message) {
                  errorMessage = error.response.data.message;
                }
                
                Alert.alert('Error', errorMessage);
                setScanned(false);
                setIsProcessing(false);
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('❌ Error al procesar QR:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      let errorMessage = 'QR inválido o expirado. Por favor, intenta de nuevo.';
      if (error.response?.status === 401) {
        errorMessage = 'Error de autenticación. Por favor, inicia sesión nuevamente en la app.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert(
        'Error',
        errorMessage,
        [
          {
            text: 'OK',
            onPress: () => {
              setScanned(false);
              setIsProcessing(false);
            },
          },
        ]
      );
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.text}>Solicitando permiso de cámara...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Sin acceso a la cámara</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.overlay}>
        <View style={styles.topOverlay} />
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          <View style={styles.scanArea}>
            <View style={styles.corner} style={[styles.corner, styles.topLeft]} />
            <View style={styles.corner} style={[styles.corner, styles.topRight]} />
            <View style={styles.corner} style={[styles.corner, styles.bottomLeft]} />
            <View style={styles.corner} style={[styles.corner, styles.bottomRight]} />
          </View>
          <View style={styles.sideOverlay} />
        </View>
        <View style={styles.bottomOverlay}>
          <Text style={styles.instructions}>
            Apunta la cámara al código QR de la aplicación web
          </Text>
          {isProcessing && (
            <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} />
          )}
          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 16,
    marginTop: 20,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  middleRow: {
    flexDirection: 'row',
    height: 300,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  scanArea: {
    width: 300,
    height: 300,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#fff',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  instructions: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  cancelButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
