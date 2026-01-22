import React, { useState, useEffect, useRef } from 'react';
import { useUser } from '@clerk/clerk-react';
import {
  UploadCloud as UploadCloudIcon,
  FileText,
  Trash2,
  HelpCircle,
  FileUp,
  CheckCircle2,
  AlertCircle,
  Search,
  X,
  Eye
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_URL = import.meta.env.VITE_API_URL;

const AdminUpload = () => {
  const { user } = useUser();

  // Only show for admins
  if (!user || user.publicMetadata?.role !== 'admin') return null;

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [docToDelete, setDocToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef();

  // Fetch all Documents
  const fetchDocuments = async () => {
    try {
      const res = await fetch(`${API_URL}/api/documents`);
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error("Failed to fetch documents", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError("File too large. Max 10MB allowed.");
      return;
    }

    setUploading(true);
    setError(null);
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_URL}/api/documents/upload`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = async () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setSuccessMsg(`Successfully uploaded: ${file.name}`);
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 5000);
          await fetchDocuments();
          setFile(null);
          if (fileInputRef.current) fileInputRef.current.value = null;
        } else {
          try {
            const data = JSON.parse(xhr.responseText);
            setError(data.error || 'Upload failed');
          } catch (e) {
            setError('Error processing document');
          }
        }
        setUploading(false);
        setProgress(0);
      };

      xhr.onerror = () => {
        setError('Network error');
        setUploading(false);
      };

      xhr.send(formData);
    } catch (err) {
      setError('Upload failed');
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!docToDelete) return;
    try {
      const res = await fetch(`${API_URL}/api/documents/${docToDelete._id}`, { method: 'DELETE' });
      if (res.ok) {
        setDocuments(documents.filter(doc => doc._id !== docToDelete._id));
        setShowDeleteModal(false);
        setDocToDelete(null);
      } else {
        setError("Delete failed");
      }
    } catch (err) {
      setError("An error occurred");
    }
  };

  const filteredDocs = documents.filter(doc =>
    doc.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full">
      {/* Dashboard Wrapper */}
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-800 pb-6">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white truncate">Admin Knowledge Base</h1>
            <p className="text-[10px] sm:text-sm text-gray-500 truncate">Curate and manage knowledge sources for Asv (AI).</p>
          </div>
          <Button
            variant="ghost"
            onClick={() => setModalOpen(true)}
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 gap-1.5 sm:gap-2 font-semibold shrink-0 text-xs sm:text-sm"
          >
            <HelpCircle className="h-4 w-4" />
            <span className="inline">Guidelines</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Upload Section */}
          <Card className="border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden bg-white dark:bg-gray-900">
            <CardHeader className="bg-gray-50/50 dark:bg-gray-800/20 px-4 py-4 sm:px-6">
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                <FileUp className="h-5 w-5 text-blue-500" />
                Upload Document
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                className={`
                  cursor-pointer border-2 border-dashed rounded-xl p-6 sm:p-10 transition-all text-center
                  ${file ? 'border-blue-400 bg-blue-50/20 dark:bg-blue-900/10' : 'border-gray-200 dark:border-gray-800 hover:border-blue-300'}
                  ${uploading ? 'opacity-50 cursor-wait' : ''}
                `}
              >
                <input ref={fileInputRef} type="file" accept=".txt,.pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />
                <UploadCloudIcon className={`h-12 w-12 mx-auto mb-3 ${file ? 'text-blue-600' : 'text-gray-300'}`} />
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {file ? file.name : 'Choose a file to start'}
                </p>
                <p className="text-[10px] text-gray-400 mt-2 uppercase tracking-widest font-bold">PDF • DOCX • TXT (Max 10MB)</p>
              </div>

              {uploading && (
                <div className="space-y-2 py-2">
                  <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-[10px] text-gray-500 text-center font-bold">UPLOADING {progress}%</p>
                </div>
              )}

              {showSuccess && (
                <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg text-xs font-bold border border-emerald-100 dark:border-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  {successMsg}
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 text-rose-600 bg-rose-50 dark:bg-rose-900/20 p-3 rounded-lg text-xs font-bold border border-rose-100 dark:border-rose-800">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl"
              >
                {uploading ? 'Processing...' : 'Upload Knowledge'}
              </Button>
            </CardContent>
          </Card>

          {/* Right: Library Section */}
          <Card className="border border-gray-100 dark:border-gray-800 shadow-sm h-full flex flex-col bg-white dark:bg-gray-900">
            <CardHeader className="bg-gray-50/50 dark:bg-gray-800/20 px-4 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-base sm:text-lg">Document Library</CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">{documents.length} Files</CardDescription>
              </div>
              <div className="relative w-full sm:w-48">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                <Input
                  placeholder="Search files..."
                  className="pl-8 h-8 text-xs bg-white dark:bg-gray-950 border-gray-100 dark:border-gray-800 focus-visible:ring-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="pt-6 flex-1 overflow-hidden">
              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                {filteredDocs.map(doc => (
                  <div key={doc._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 hover:border-blue-100 dark:hover:border-blue-900 transition-colors group gap-3">
                    <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
                      <div className="h-8 w-8 rounded-lg bg-gray-50 dark:bg-gray-900 flex items-center justify-center text-gray-400 shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm truncate">{doc.filename}</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">{new Date(doc.uploadDate).toLocaleDateString()} • {Math.round(doc.size / 1024)} KB</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 w-full sm:w-auto justify-end border-t sm:border-none pt-2 sm:pt-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`${API_URL}/api/documents/view/${doc._id}`, '_blank')}
                        className="text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg p-2 flex-1 sm:flex-none justify-center"
                        title="View Document"
                      >
                        <Eye className="h-4 w-4 mr-2 sm:mr-0" />
                        <span className="sm:hidden text-[10px] font-bold uppercase">View</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { setDocToDelete(doc); setShowDeleteModal(true); }}
                        className="text-gray-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg p-2 flex-1 sm:flex-none justify-center"
                        title="Delete Document"
                      >
                        <Trash2 className="h-4 w-4 mr-2 sm:mr-0" />
                        <span className="sm:hidden text-[10px] font-bold uppercase">Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredDocs.length === 0 && (
                  <div className="text-center py-20 text-gray-400 text-sm italic">
                    {searchTerm ? 'No matches' : 'Library is empty'}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* MODALS - Fixed with high z-index and inset-0 to cover full viewport */}

      {/* Guidelines Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-300">
          <Card className="w-full max-w-xl bg-white dark:bg-gray-950 border-none shadow-2xl relative animate-in zoom-in-95 duration-300">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="h-4 w-4" />
            </Button>

            <CardHeader className="border-b border-gray-100 dark:border-gray-800 p-6 sm:p-8">
              <CardTitle className="text-xl font-bold tracking-tight">System Guidelines</CardTitle>
              <CardDescription className="text-xs uppercase tracking-widest font-bold text-blue-600">Document Requirements</CardDescription>
            </CardHeader>

            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Supported Files</h4>
                  <ul className="text-xs font-semibold space-y-1 text-gray-700 dark:text-gray-300">
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> PDF (.pdf)</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> Word (.docx)</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> Text (.txt)</li>
                  </ul>
                </div>
                <div className="space-y-1">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Constraints</h4>
                  <ul className="text-xs font-semibold space-y-1 text-gray-700 dark:text-gray-300">
                    <li className="flex items-center gap-2"><AlertCircle className="h-3 w-3 text-blue-500" /> Max 10MB per file</li>
                    <li className="flex items-center gap-2"><AlertCircle className="h-3 w-3 text-blue-500" /> Multi-file supported</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">How It Works</h4>
                <div className="space-y-3">
                  {[
                    "Upload policy docs, manuals, or training files.",
                    "AskIT extracts text and splits it into searchable segments.",
                    "System builds semantic embeddings for advanced search.",
                    "Asv (AI) generates answers grounded directly in your uploaded data."
                  ].map((text, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <span className="shrink-0 h-4 w-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">{i + 1}</span>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-1">Important</h4>
                <p className="text-[11px] text-blue-700 dark:text-blue-400 leading-relaxed italic">
                  Scanned images or locked PDFs cannot be analyzed. Ensure documents have selectable text for the best results.
                </p>
              </div>

              <Button onClick={() => setModalOpen(false)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl">
                I Understand
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <Card className="w-full max-w-sm bg-white dark:bg-gray-950 border-none shadow-2xl animate-in zoom-in-95 duration-200">
            <CardHeader className="text-center pt-10 pb-4 px-8">
              <div className="h-16 w-16 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="h-8 w-8" />
              </div>
              <CardTitle className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">Delete Document?</CardTitle>
              <CardDescription className="text-xs px-4 mt-2">
                Removing <span className="font-bold text-gray-900 dark:text-white">"{docToDelete?.filename}"</span> will permanently revoke Asv (AI) access.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3 pt-6 pb-10 px-8">
              <Button
                variant="outline"
                className="flex-1 h-11 border-gray-200 dark:border-gray-800 font-bold text-[10px] uppercase rounded-xl"
                onClick={() => { setShowDeleteModal(false); setDocToDelete(null); }}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 h-11 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] uppercase rounded-xl shadow-lg shadow-rose-500/20"
                onClick={confirmDelete}
              >
                Delete
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminUpload;
