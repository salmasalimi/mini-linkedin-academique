import re

file_path = r'c:\Mini linkdIn Acd\Mini linkdIn Acd\frontend-main\src\pages\OffresStage.jsx'

with open(file_path, 'r', encoding='utf-8') as f:
    text = f.read()

# Split the string at `    }, []);\n\n    const chargerMesCandidatures = async () => {`
parts = text.split('    }, []);\n\n    const chargerMesCandidatures = async () => {')

if len(parts) == 2:
    header = parts[0]
    tail = '\n    const chargerMesCandidatures = async () => {' + parts[1]
    
    # Actually header ends with:
    # const CandidatureModal = ({ isOpen, onClose, offre, onSubmit }) => {
    #     const [message, setMessage] = useState("");
    #     const [cvUrl, setCvUrl] = useState("");
    #     const [fileName, setFileName] = useState("");
    #     const [uploading, setUploading] = useState(false);
    #     const [error, setError] = useState("");\n\n
    
    match = re.search(r'^(.*?const CandidatureModal = \(\{ isOpen, onClose, offre, onSubmit \}\) => \{)', text, re.DOTALL)
    if match:
        true_header = match.group(1)
        
        with open('restore.py', 'r', encoding='utf-8') as f2:
            restore_code = f2.read()
            # extract the chunk we want from restore.py variable hook_injection
        
        rest_of_file = r"""
    const [message, setMessage] = useState("");
    const [cvUrl, setCvUrl] = useState("");
    const [fileName, setFileName] = useState("");
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    if (!isOpen) return null;

    const handleFileChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        if (selectedFile.type !== "application/pdf") {
            setError("Le fichier doit être au format PDF uniquement.");
            return;
        }

        setError("");
        setUploading(true);
        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            const res = await api.post("/uploads", formData, {
                headers: {}
            });
            setCvUrl(res.data.url);
            setFileName(selectedFile.name);
        } catch (err) {
            console.error("Upload error", err);
            setError("Erreur lors de l'importation de votre CV.");
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveFile = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setCvUrl("");
        setFileName("");
        setError("");
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-fadeInUp">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-800">Postuler à : {offre.titre}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X size={20} className="text-slate-500" />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Message de motivation (optionnel)</label>
                        <textarea 
                            rows={4} 
                            className={inputCls} 
                            placeholder="Pourquoi êtes-vous le candidat idéal ?"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            maxLength={500}
                        />
                        <p className="text-[10px] text-slate-400 mt-1 text-right">{message.length}/500</p>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Votre CV (Format PDF uniquement) *</label>
                        <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100/50 transition cursor-pointer relative group">
                            <input 
                                type="file" 
                                accept=".pdf" 
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                disabled={uploading}
                            />
                            {uploading ? (
                                <div className="flex flex-col items-center gap-2">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                    <p className="text-xs text-slate-500 font-bold">Importation du CV en cours...</p>
                                </div>
                            ) : cvUrl ? (
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center border border-green-200">
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                    <p className="text-sm text-slate-800 font-bold text-center">CV chargé avec succès !</p>
                                    <p className="text-xs text-slate-500 max-w-[280px] truncate text-center">{fileName}</p>
                                    <button 
                                        type="button"
                                        onClick={handleRemoveFile} 
                                        className="mt-2 text-xs font-bold text-red-500 hover:text-red-700 hover:underline z-10"
                                    >
                                        Supprimer et changer de CV
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center text-center gap-2">
                                    <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center border border-blue-100 group-hover:scale-110 transition">
                                        <FileText className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-800 font-bold">Importer mon CV PDF</p>
                                        <p className="text-xs text-slate-400 mt-1">Glissez-déposez ou cliquez pour parcourir vos fichiers</p>
                                    </div>
                                </div>
                            )}
                        </div>
                        {error && (
                            <p className="text-xs text-red-500 mt-2 flex items-center gap-1 font-semibold">
                                <AlertCircle size={14} /> {error}
                            </p>
                        )}
                    </div>
                </div>
                <div className="p-6 bg-slate-50 flex gap-3">
                    <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-white transition-colors">
                        Annuler
                    </button>
                    <button 
                        onClick={() => onSubmit({ message, cvUrl })}
                        disabled={uploading || !cvUrl}
                        className={`flex-1 px-4 py-2.5 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${(!cvUrl || uploading) ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100'}`}
                    >
                        <Send size={18} /> Envoyer la candidature
                    </button>
                </div>
            </div>
        </div>
    );
};

const OffresStage = () => {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    const enseignantId =
        currentUser?.idUtilisateur ||
        currentUser?.id;


    const [offres,      setOffres]      = useState([]);
    const [search,      setSearch]      = useState("");
    const [editingId,   setEditingId]   = useState(null);
    const [showForm,    setShowForm]    = useState(false);
    const [loading,     setLoading]     = useState(false);
    const [formData,    setFormData]    = useState(EMPTY_FORM);
    const [activeFilter,setActiveFilter]= useState("Tous");
    const [myApplications, setMyApplications] = useState([]);
    const [applyModal, setApplyModal] = useState({ isOpen: false, offre: null });

    const [showPostulerModal, setShowPostulerModal] = useState(false);
    const [alreadyApplied, setAlreadyApplied] = useState(false);
    const [offreSelectionnee, setOffreSelectionnee] = useState(null);
    const user = { ...currentUser, id: currentUser?.id || currentUser?.idUtilisateur };

    useEffect(() => {
        const checkApplied = async () => {
            if (!offreSelectionnee) {
                setAlreadyApplied(false);
                return;
            }
            const etudiantId = user?.id;
            if (!etudiantId) return;

            try {
                const res = await api.get(`/candidatures/check?idOffre=${offreSelectionnee.idOffre}&idEtudiant=${etudiantId}`);
                if (res.data === true) {
                    setAlreadyApplied(true);
                } else {
                    setAlreadyApplied(false);
                }
            } catch (err) {
                console.error("Erreur check candidature:", err);
                setAlreadyApplied(false);
            }
        };
        checkApplied();
    }, [offreSelectionnee, user]);
    const { toasts, addToast, removeToast } = useToast();

    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        const checkQueryId = () => {
            const idParam = searchParams.get("id");
            if (idParam && offres.length > 0) {
                const targetOffre = offres.find(o => o.idOffre.toString() === idParam);
                if (targetOffre) {
                    setOffreSelectionnee(targetOffre);
                    setShowPostulerModal(true);
                    
                    const newParams = new URLSearchParams(searchParams);
                    newParams.delete("id");
                    setSearchParams(newParams, { replace: true });
                }
            }
        };
        checkQueryId();
    }, [searchParams, offres, setSearchParams]);

    const isEtudiant = currentUser?.role === "ROLE_ETUDIANT" || currentUser?.typeUtilisateur === "ETUDIANT";
    const isAdmin = currentUser?.role === "ROLE_ADMIN";
    const isEnseignant = !isEtudiant && !isAdmin;

    const filters = ["Tous", "PFE", "PFA", "Stage d'été"];

    useEffect(() => { 
        chargerOffres(); 
        if (isEtudiant) chargerMesCandidatures();
    }, []);
"""
        
        full_text = true_header + rest_of_file + tail
        
        with open(file_path, 'w', encoding='utf-8') as f3:
            f3.write(full_text)
        print('Fixed successfully!')
else:
    print('Split failed')
