
import React, { useState } from 'react';

interface SettingsProps {
  currentUrl: string | undefined;
  onSaveUrl: (url: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ currentUrl, onSaveUrl }) => {
  const [url, setUrl] = useState(currentUrl || '');
  const [status, setStatus] = useState<'IDLE' | 'SAVED'>('IDLE');

  const handleSave = () => {
    onSaveUrl(url);
    setStatus('SAVED');
    setTimeout(() => setStatus('IDLE'), 2000);
  };

  return (
    <div className="pb-20 animate-in fade-in duration-300">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Integração com Google Sheets</h2>
        
        <p className="text-gray-600 text-sm mb-6 leading-relaxed">
          Para salvar suas vendas automaticamente em uma planilha, siga os passos abaixo:
        </p>

        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 mb-6 text-sm space-y-2 text-indigo-900">
            <p>1. Crie uma planilha no Google Sheets.</p>
            <p>2. Vá em <strong>Extensões &gt; Apps Script</strong>.</p>
            <p>3. Cole o código fornecido abaixo (já configurei com seu ID).</p>
            <p>4. Clique em <strong>Implantar &gt; Nova Implantação</strong> (ou Gerenciar Implantações se já existir).</p>
            <p>5. Selecione o tipo <strong>"App da Web"</strong>.</p>
            <p>6. Em "Quem pode acessar", escolha: <strong>"Qualquer pessoa"</strong> (ISSO É CRUCIAL).</p>
            <p>7. Copie a URL gerada e cole no campo abaixo.</p>
        </div>

        <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">URL da Implantação (Web App)</label>
            <input 
                type="text" 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/..."
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-xs"
            />
        </div>

        <button 
            onClick={handleSave}
            className={`w-full py-3 font-bold rounded-xl transition-all ${
                status === 'SAVED' 
                ? 'bg-green-500 text-white' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
        >
            {status === 'SAVED' ? 'Configuração Salva!' : 'Salvar Configuração'}
        </button>

        <div className="mt-8 border-t border-gray-100 pt-6">
            <h3 className="font-bold text-gray-700 mb-2">Código para o Google Apps Script</h3>
            <div className="bg-gray-900 text-gray-300 p-4 rounded-xl overflow-x-auto text-xs font-mono relative group">
                <pre>{`function doPost(e) {
  // ID DA SUA PLANILHA
  var id = "1HAsvD4jLS2__LI6xGVTZnKdvteABRYYqTU74fKVQ66Y";
  var ss = SpreadsheetApp.openById(id);
  
  // NOME DA ABA
  var sheet = ss.getSheetByName("CONTROLE");
  
  // Se não achar a aba CONTROLE, cria ou usa a ativa
  if (!sheet) {
    sheet = ss.getActiveSheet();
  }

  var data = JSON.parse(e.postData.contents);
  
  // Adiciona a linha com os dados recebidos
  sheet.appendRow([
    data.data,
    data.cliente,
    data.servicos,
    data.total,
    data.pagamento
  ]);
  
  return ContentService.createTextOutput("Sucesso")
    .setMimeType(ContentService.MimeType.TEXT);
}`}</pre>
                <p className="mt-2 text-gray-500 italic">// Copie este código e cole no Apps Script da sua planilha</p>
            </div>
        </div>
      </div>
    </div>
  );
};
