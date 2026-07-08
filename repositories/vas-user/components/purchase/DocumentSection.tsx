import React, { useRef } from 'react';
import { Download, FileText, Upload, Plus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PurchaseDocument, DocumentType } from '@/lib/purchase-transaction-data';

interface DocumentSectionProps {
  documents: PurchaseDocument[];
  onUpload: (type: DocumentType, file: File) => void;
}

const DOCUMENT_LABELS: Record<DocumentType, string> = {
  IMPORTANT_EXPLANATION: '重要事項説明書',
  SALES_CONTRACT: '売買契約書',
  RECEIPT: '領収書',
  OTHER: 'その他書類',
};

export const DocumentSection: React.FC<DocumentSectionProps> = ({ documents, onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedType, setSelectedType] = React.useState<DocumentType>('OTHER');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(selectedType, file);
    }
  };

  const triggerUpload = (type: DocumentType) => {
    setSelectedType(type);
    fileInputRef.current?.click();
  };

  return (
    <Card className="border-slate-200 overflow-hidden shadow-sm">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            関連書類
          </CardTitle>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileChange}
          />
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          {documents.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400">
              <Upload className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm font-medium">アップロードされた書類はありません</p>
            </div>
          ) : (
            documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-slate-800 truncate">
                        {doc.file_name}
                      </span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 rounded bg-white text-slate-500 border-slate-200 font-medium">
                        {DOCUMENT_LABELS[doc.document_type]}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      アップロード日: {new Date(doc.created_at).toLocaleDateString('ja-JP')} ・ {doc.uploaded_by === 'staff' ? '運営スタッフ' : 'あなた'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="w-9 h-9 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all rounded-full"
                    title="ダウンロード"
                    asChild
                  >
                    <a href={doc.file_url} download={doc.file_name}>
                      <Download className="w-4 h-4" />
                    </a>
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="p-4 bg-slate-50/50 border-t border-slate-100">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(DOCUMENT_LABELS) as DocumentType[]).map((type) => (
              <Button 
                key={type}
                variant="outline" 
                size="sm" 
                className="bg-white border-slate-200 text-slate-600 font-bold text-xs hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all gap-1.5 rounded-lg h-9"
                onClick={() => triggerUpload(type)}
              >
                <Plus className="w-3.5 h-3.5" />
                {DOCUMENT_LABELS[type]}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
