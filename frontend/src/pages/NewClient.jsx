import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import * as clientsService from '../services/clientsService';
import { isValidDNI } from '../utils/formatters';

export default function NewClient() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    dni: '',
    nombreCompleto: '',
    email: '',
    telefono: '',
  });
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleDNISearch = async () => {
    if (!isValidDNI(formData.dni)) {
      setError('DNI debe tener 8 dígitos numéricos');
      return;
    }

    setSearching(true);
    setError('');

    try {
      const response = await clientsService.searchDNI(formData.dni);

      if (response.existingClient) {
        setError('Ya existe un cliente con este DNI');
        setFormData((prev) => ({
          ...prev,
          nombreCompleto: response.existingClient.nombreCompleto,
          email: response.existingClient.email || '',
          telefono: response.existingClient.telefono || '',
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          nombreCompleto: response.data.nombreCompleto,
        }));
        setSuccess(`Datos encontrados en ${response.data.source === 'mock' ? 'base de datos de prueba' : 'RENIEC'}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al buscar DNI. Puede ingresar los datos manualmente.');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await clientsService.createClient(formData);
      navigate('/clients');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear cliente');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Registrar Nuevo Cliente</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card">
          <div className="space-y-4">
            {/* DNI con búsqueda */}
            <div>
              <label htmlFor="dni" className="label">
                DNI (8 dígitos) *
              </label>
              <div className="flex space-x-2">
                <input
                  id="dni"
                  name="dni"
                  type="text"
                  maxLength="8"
                  required
                  className="input flex-1"
                  value={formData.dni}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={handleDNISearch}
                  disabled={searching || !formData.dni}
                  className="btn btn-secondary whitespace-nowrap"
                >
                  {searching ? 'Buscando...' : 'Buscar RENIEC'}
                </button>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Ingrese el DNI y haga clic en "Buscar" para autocompletar datos
              </p>
            </div>

            {/* Nombre Completo */}
            <div>
              <label htmlFor="nombreCompleto" className="label">
                Nombre Completo *
              </label>
              <input
                id="nombreCompleto"
                name="nombreCompleto"
                type="text"
                required
                className="input"
                value={formData.nombreCompleto}
                onChange={handleChange}
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="input"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            {/* Teléfono */}
            <div>
              <label htmlFor="telefono" className="label">
                Teléfono
              </label>
              <input
                id="telefono"
                name="telefono"
                type="tel"
                className="input"
                value={formData.telefono}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mt-6 flex space-x-3">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
            >
              {saving ? 'Guardando...' : 'Guardar Cliente'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/clients')}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
