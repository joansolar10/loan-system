import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import * as loansService from '../services/loansService';
import { formatCurrency, formatDate, downloadBlob } from '../utils/formatters';

export default function LoanDetails() {
  const { id } = useParams();
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  useEffect(() => {
    loadLoan();
  }, [id]);

  const loadLoan = async () => {
    try {
      const response = await loansService.getLoan(id);
      setLoan(response.loan);
    } catch (err) {
      console.error('Error cargando préstamo:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloadingPDF(true);
    try {
      const blob = await loansService.downloadSchedulePDF(id);
      downloadBlob(blob, `cronograma_${id.substring(0, 8)}.pdf`);
    } catch (err) {
      alert('Error al descargar PDF');
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleDownloadDeclaration = async (declarationId, tipo) => {
    try {
      const blob = await loansService.downloadDeclarationPDF(id, declarationId);
      downloadBlob(blob, `declaracion_${tipo}.pdf`);
    } catch (err) {
      alert('Error al descargar declaración');
    }
  };

  const handlePayInstallment = async (numero) => {
    if (!confirm(`¿Marcar cuota ${numero} como pagada?`)) return;

    try {
      await loansService.payInstallment(id, numero, {});
      loadLoan();
    } catch (err) {
      alert('Error al marcar cuota como pagada');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      </Layout>
    );
  }

  if (!loan) {
    return (
      <Layout>
        <div className="card text-center py-12">
          <p className="text-gray-500">Préstamo no encontrado</p>
        </div>
      </Layout>
    );
  }

  const totales = loan.installments.reduce(
    (acc, inst) => ({
      totalAmortizacion: acc.totalAmortizacion + parseFloat(inst.amortizacion),
      totalInteres: acc.totalInteres + parseFloat(inst.interes),
      totalCuotas: acc.totalCuotas + parseFloat(inst.cuotaTotal),
    }),
    { totalAmortizacion: 0, totalInteres: 0, totalCuotas: 0 }
  );

  return (
    <Layout>
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Detalles del Préstamo</h1>
          <Link to="/loans" className="text-primary-600 hover:text-primary-700">
            ← Volver a Préstamos
          </Link>
        </div>

        {/* Información del Préstamo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Información del Cliente</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Nombre:</span>
                <span className="font-medium">{loan.client.nombreCompleto}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">DNI:</span>
                <span className="font-medium">{loan.client.dni}</span>
              </div>
              {loan.client.email && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium">{loan.client.email}</span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Detalles del Préstamo</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Monto:</span>
                <span className="font-medium text-primary-600">{formatCurrency(loan.monto)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tasa Anual:</span>
                <span className="font-medium">{loan.tasaAnual}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Plazo:</span>
                <span className="font-medium">{loan.plazoDias} días</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Cuotas:</span>
                <span className="font-medium">{loan.numCuotas}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fecha Desembolso:</span>
                <span className="font-medium">{formatDate(loan.fechaDesembolso)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Estado:</span>
                <span className={`font-medium ${loan.estado === 'ACTIVO' ? 'text-green-600' : 'text-blue-600'}`}>
                  {loan.estado}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Declaraciones Juradas */}
        {loan.declarations && loan.declarations.length > 0 && (
          <div className="card mb-6 bg-yellow-50 border border-yellow-200">
            <h2 className="text-lg font-semibold text-yellow-900 mb-4">Declaraciones Juradas</h2>
            <div className="space-y-2">
              {loan.declarations.map((decl) => (
                <div key={decl.id} className="flex justify-between items-center">
                  <div>
                    <span className="font-medium text-yellow-900">
                      {decl.tipo.replace('_', ' ')} - Umbral: {formatCurrency(decl.umbralAplicado)}
                    </span>
                    <p className="text-sm text-yellow-700">
                      Generada: {formatDate(decl.fechaGeneracion)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadDeclaration(decl.id, decl.tipo)}
                    className="btn btn-secondary text-sm"
                  >
                    Descargar PDF
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cronograma */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Cronograma de Pagos</h2>
            <button
              onClick={handleDownloadPDF}
              disabled={downloadingPDF}
              className="btn btn-primary text-sm"
            >
              {downloadingPDF ? 'Descargando...' : 'Descargar PDF'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">N°</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Cuota</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amortización</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Interés</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Saldo</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acción</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loan.installments.map((inst) => (
                  <tr key={inst.id} className={inst.pagado ? 'bg-green-50' : ''}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{inst.numero}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDate(inst.fechaPago)}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">{formatCurrency(inst.cuotaTotal)}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(inst.amortizacion)}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(inst.interes)}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(inst.saldoRestante)}</td>
                    <td className="px-4 py-3 text-center">
                      {inst.pagado ? (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">PAGADO</span>
                      ) : (
                        <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded">PENDIENTE</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {!inst.pagado && (
                        <button
                          onClick={() => handlePayInstallment(inst.numero)}
                          className="text-sm text-primary-600 hover:text-primary-800 font-medium"
                        >
                          Marcar Pagada
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr className="font-bold">
                  <td colSpan="2" className="px-4 py-3 text-sm text-gray-900">TOTALES</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-900">{formatCurrency(totales.totalCuotas)}</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-900">{formatCurrency(totales.totalAmortizacion)}</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-900">{formatCurrency(totales.totalInteres)}</td>
                  <td colSpan="3"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
