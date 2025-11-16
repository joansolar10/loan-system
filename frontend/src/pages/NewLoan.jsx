import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import * as clientsService from '../services/clientsService';
import * as loansService from '../services/loansService';

export default function NewLoan() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    clientId: '',
    monto: '',
    tasaAnual: '12',
    fechaDesembolso: new Date().toISOString().split('T')[0],
    plazoDias: '90',
    numCuotas: '3',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const response = await clientsService.listClients({ limit: 100 });
      setClients(response.clients);
    } catch (err) {
      console.error('Error cargando clientes:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-calcular número de cuotas
    if (name === 'plazoDias') {
      const cuotas = Math.floor(parseInt(value) / 30);
      setFormData((prev) => ({
        ...prev,
        numCuotas: cuotas.toString(),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loansService.createLoan({
        ...formData,
        monto: parseFloat(formData.monto),
        tasaAnual: parseFloat(formData.tasaAnual),
        plazoDias: parseInt(formData.plazoDias),
        numCuotas: parseInt(formData.numCuotas),
      });

      navigate(`/loans/${response.loan.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear préstamo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Nuevo Préstamo</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card">
          <div className="space-y-4">
            {/* Cliente */}
            <div>
              <label htmlFor="clientId" className="label">
                Cliente *
              </label>
              <select
                id="clientId"
                name="clientId"
                required
                className="input"
                value={formData.clientId}
                onChange={handleChange}
              >
                <option value="">Seleccione un cliente</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.nombreCompleto} - DNI: {client.dni}
                  </option>
                ))}
              </select>
            </div>

            {/* Monto */}
            <div>
              <label htmlFor="monto" className="label">
                Monto del Préstamo (S/.) *
              </label>
              <input
                id="monto"
                name="monto"
                type="number"
                step="0.01"
                min="100"
                required
                className="input"
                value={formData.monto}
                onChange={handleChange}
              />
            </div>

            {/* Tasa Anual */}
            <div>
              <label htmlFor="tasaAnual" className="label">
                Tasa Anual Nominal (%) *
              </label>
              <input
                id="tasaAnual"
                name="tasaAnual"
                type="number"
                step="0.01"
                min="0"
                max="100"
                required
                className="input"
                value={formData.tasaAnual}
                onChange={handleChange}
              />
            </div>

            {/* Fecha de Desembolso */}
            <div>
              <label htmlFor="fechaDesembolso" className="label">
                Fecha de Desembolso *
              </label>
              <input
                id="fechaDesembolso"
                name="fechaDesembolso"
                type="date"
                required
                className="input"
                value={formData.fechaDesembolso}
                onChange={handleChange}
              />
            </div>

            {/* Plazo en Días */}
            <div>
              <label htmlFor="plazoDias" className="label">
                Plazo en Días (múltiplo de 30) *
              </label>
              <select
                id="plazoDias"
                name="plazoDias"
                required
                className="input"
                value={formData.plazoDias}
                onChange={handleChange}
              >
                <option value="30">30 días (1 mes)</option>
                <option value="60">60 días (2 meses)</option>
                <option value="90">90 días (3 meses)</option>
                <option value="120">120 días (4 meses)</option>
                <option value="150">150 días (5 meses)</option>
                <option value="180">180 días (6 meses)</option>
                <option value="270">270 días (9 meses)</option>
                <option value="360">360 días (12 meses)</option>
              </select>
            </div>

            {/* Número de Cuotas */}
            <div>
              <label htmlFor="numCuotas" className="label">
                Número de Cuotas *
              </label>
              <input
                id="numCuotas"
                name="numCuotas"
                type="number"
                min="1"
                required
                className="input"
                value={formData.numCuotas}
                onChange={handleChange}
                readOnly
              />
              <p className="mt-1 text-sm text-gray-500">
                Se calcula automáticamente: Plazo / 30
              </p>
            </div>

            {/* Info sobre declaraciones */}
            {parseFloat(formData.monto) >= 5000 && (
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
                <p className="text-sm text-yellow-800">
                  <strong>Atención:</strong> Este préstamo requiere declaración jurada de origen de fondos
                  {parseFloat(formData.monto) >= 10000 && ' (umbral de S/ 10,000)'}
                  {parseFloat(formData.monto) >= 5000 && parseFloat(formData.monto) < 10000 && ' (umbral de S/ 5,000)'}.
                  Se generará automáticamente.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex space-x-3">
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Creando...' : 'Crear Préstamo'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/loans')}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </form>

        <div className="mt-6 card bg-blue-50 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">Sistema de Cálculo</h3>
          <p className="text-sm text-blue-800">
            Se utilizará el <strong>sistema francés (cuota fija)</strong> para el cálculo del cronograma.
            El cronograma se generará automáticamente con cuotas mensuales (cada 30 días).
          </p>
        </div>
      </div>
    </Layout>
  );
}
