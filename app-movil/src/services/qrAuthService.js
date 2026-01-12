import api from './api';

export const qrAuthService = {
  // Generar un código QR para login web
  async generateQRCode(accessToken) {
    try {
      const response = await api.post(
        '/auth/qr/generate',
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error al generar código QR:', error);
      throw error;
    }
  },

  // Verificar el estado del QR
  async checkQRStatus(qrId, accessToken) {
    try {
      const response = await api.get(`/auth/qr/status/${qrId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error al verificar estado del QR:', error);
      throw error;
    }
  },

  // Confirmar el login desde el móvil
  async confirmQRLogin(qrId, accessToken) {
    try {
      const response = await api.post(
        `/auth/qr/confirm/${qrId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error al confirmar login QR:', error);
      throw error;
    }
  },

  // Rechazar el login desde el móvil
  async rejectQRLogin(qrId, accessToken) {
    try {
      const response = await api.post(
        `/auth/qr/reject/${qrId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error al rechazar login QR:', error);
      throw error;
    }
  },
};
