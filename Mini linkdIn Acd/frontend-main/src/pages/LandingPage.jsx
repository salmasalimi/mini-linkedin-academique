import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Newspaper, Users, Briefcase, FolderGit2, BookOpen, MessageSquare, 
  ChevronRight, CheckCircle2, GraduationCap, LayoutDashboard
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

const useIntersectionObserver = (options = { threshold: 0.1 }) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsIntersecting(true);
        observer.unobserve(entry.target);
      }
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [options.threshold]);

  return [ref, isIntersecting];
};

const AnimatedCounter = ({ end, duration = 1500, label, icon: Icon }) => {
  const [count, setCount] = useState(0);
  const [ref, isVisible] = useIntersectionObserver();

  useEffect(() => {
    if (!isVisible) return;
    
    let startTime = null;
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      // easeOutQuart
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeProgress * end));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    
    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  return (
    <div ref={ref} className="flex flex-col items-center text-white">
      <div className="bg-white/20 p-4 rounded-full mb-3 backdrop-blur-sm">
        <Icon className="w-8 h-8 text-white" />
      </div>
      <div className="text-4xl font-bold mb-1">{count}+</div>
      <div className="text-blue-100 font-medium">{label}</div>
    </div>
  );
};

const Section = ({ children, className = "", id }) => {
  const [ref, isVisible] = useIntersectionObserver();
  
  return (
    <section 
      id={id}
      ref={ref} 
      className={`py-20 transition-all duration-700 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
    >
      {children}
    </section>
  );
};

const LandingPage = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* 1. NAVBAR FIXE */}
      <PublicNavbar scrolled={scrolled} />

      {/* 2. HERO SECTION */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-gradient-to-br from-white to-[#f0f7ff]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="lg:w-1/2 text-center lg:text-left animate-fadeInUp">
              <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 mb-6 leading-tight">
                La plateforme qui connecte la <span className="text-linkedin-blue">communauté académique</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto lg:mx-0">
                Étudiants, enseignants — partagez vos projets, trouvez des stages, collaborez en temps réel et construisez votre avenir.
              </p>
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                <Link to="/register" className="px-8 py-4 rounded-full font-semibold text-lg text-white bg-linkedin-blue hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2">
                  Rejoindre maintenant <ChevronRight className="w-5 h-5" />
                </Link>
                <a href="#fonctionnalites" className="px-8 py-4 rounded-full font-semibold text-lg text-linkedin-blue border-2 border-linkedin-blue hover:bg-blue-50 transition-all active:scale-95 text-center">
                  Voir les fonctionnalités
                </a>
              </div>
            </div>
            
            <div className="lg:w-1/2 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              <div className="relative w-full max-w-lg mx-auto">
                <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
                <div className="absolute top-0 -right-4 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
                
                {/* Mockup Profile Card */}
                <div className="relative bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
                  <div className="h-24 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-t-xl -mx-6 -mt-6 mb-12 relative">
                    <div className="absolute -bottom-10 left-6 w-20 h-20 bg-white rounded-full p-1 shadow-md">
                      <div className="w-full h-full bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl">
                        A
                      </div>
                    </div>
                  </div>
                  <h3 className="font-bold text-xl mb-1">Amina B.</h3>
                  <p className="text-gray-500 text-sm mb-4">Étudiante en Ingénierie Informatique</p>
                  <div className="flex gap-2 mb-6">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">À la recherche d'un stage</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="text-linkedin-blue w-5 h-5" />
                      <div className="h-2.5 bg-gray-200 rounded-full w-full"></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="text-linkedin-blue w-5 h-5" />
                      <div className="h-2.5 bg-gray-200 rounded-full w-5/6"></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="text-linkedin-blue w-5 h-5" />
                      <div className="h-2.5 bg-gray-200 rounded-full w-4/6"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SECTION STATISTIQUES */}
      <section className="bg-linkedin-blue py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'white\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <AnimatedCounter end={500} label="Étudiants inscrits" icon={GraduationCap} />
            <AnimatedCounter end={80} label="Enseignants actifs" icon={Users} />
            <AnimatedCounter end={1200} label="Projets publiés" icon={FolderGit2} />
            <AnimatedCounter end={300} label="Connexions" icon={Briefcase} />
          </div>
        </div>
      </section>

      {/* 4. SECTION FONCTIONNALITÉS */}
      <Section id="fonctionnalites" className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Tout ce dont vous avez besoin pour réussir</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Une suite complète d'outils pensés spécifiquement pour les besoins du monde académique.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Newspaper, color: 'text-blue-500', bg: 'bg-blue-100', title: 'Feed Académique', desc: 'Publiez et réagissez aux actualités, articles et mises à jour de votre réseau.' },
              { icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-100', title: 'Réseautage', desc: 'Connectez-vous avec toute la communauté : étudiants, alumni et professeurs.' },
              { icon: Briefcase, color: 'text-emerald-500', bg: 'bg-emerald-100', title: 'Stages & Offres', desc: 'Trouvez et publiez des offres de stage adaptées à votre cursus.' },
              { icon: FolderGit2, color: 'text-amber-500', bg: 'bg-amber-100', title: 'Projets Collaboratifs', desc: 'Travaillez ensemble sur vos projets et constituez votre portfolio.' },
              { icon: BookOpen, color: 'text-purple-500', bg: 'bg-purple-100', title: 'Cours & Certifications', desc: 'Accédez aux ressources pédagogiques partagées par vos enseignants.' },
              { icon: MessageSquare, color: 'text-rose-500', bg: 'bg-rose-100', title: 'Messagerie Temps Réel', desc: 'Échangez instantanément en privé ou dans des groupes de travail.' }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-lg hover:scale-[1.03] transition-all duration-300">
                <div className={`${feature.bg} ${feature.color} w-14 h-14 rounded-lg flex items-center justify-center mb-6`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 5. SECTION COMMENT ÇA MARCHE */}
      <Section id="comment-ca-marche" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Comment ça marche ?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Commencez en quelques minutes et donnez un coup d'accélérateur à votre parcours.</p>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-start gap-8 md:gap-4 relative">
            {/* Ligne connectrice sur desktop */}
            <div className="hidden md:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-blue-100 -z-10"></div>
            
            {[
              { step: 1, title: 'Créez votre profil', desc: 'Inscrivez-vous en tant qu\'étudiant ou enseignant et complétez vos informations.' },
              { step: 2, title: 'Connectez-vous', desc: 'Trouvez vos camarades, professeurs et rejoignez des groupes académiques.' },
              { step: 3, title: 'Collaborez & Progressez', desc: 'Partagez vos projets, postulez à des offres et échangez des ressources.' }
            ].map((item, idx) => (
              <div key={idx} className="flex-1 text-center relative w-full">
                <div className="w-16 h-16 mx-auto bg-linkedin-blue text-white rounded-full flex items-center justify-center text-2xl font-bold mb-6 shadow-lg border-4 border-white">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 px-4">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 6. SECTION TÉMOIGNAGES */}
      <Section id="temoignages" className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Ce qu'en disent nos utilisateurs</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Amina B.', role: 'Étudiante en Informatique', quote: "J'ai trouvé mon stage de fin d'études grâce au réseau partagé sur Mini LinkedIn !", initial: 'A', color: 'bg-blue-100 text-blue-600' },
              { name: 'Prof. Rachid M.', role: 'Enseignant', quote: "Un excellent outil pour suivre l'évolution de mes étudiants et partager mes supports de cours facilement.", initial: 'R', color: 'bg-green-100 text-green-600' },
              { name: 'Youssef K.', role: 'Étudiant en GI', quote: "Les groupes académiques sont très utiles pour réviser et organiser nos projets de groupe.", initial: 'Y', color: 'bg-purple-100 text-purple-600' }
            ].map((t, i) => (
              <div key={i} className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 relative">
                <div className="text-4xl text-gray-300 absolute top-4 right-6 font-serif">"</div>
                <p className="text-gray-700 italic mb-6 relative z-10">{t.quote}</p>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${t.color}`}>
                    {t.initial}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{t.name}</h4>
                    <p className="text-sm text-gray-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 7. CTA FINALE */}
      <section className="py-24 bg-gradient-to-r from-linkedin-blue to-indigo-600 text-center px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold text-white mb-6">Prêt à rejoindre la communauté ?</h2>
          <p className="text-xl text-blue-100 mb-10">Rejoignez des centaines d'étudiants et d'enseignants qui collaborent déjà sur Mini LinkedIn.</p>
          <Link to="/register" className="inline-block px-8 py-4 rounded-full font-bold text-lg text-linkedin-blue bg-white hover:bg-gray-50 transition-all shadow-lg active:scale-95">
            Créer mon compte gratuitement
          </Link>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="bg-slate-900 text-slate-300 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 border-b border-slate-800 pb-8">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-linkedin-blue text-white p-1 rounded text-sm font-bold leading-none">in</div>
              <span className="text-lg font-bold text-white tracking-tight">Mini LinkedIn</span>
            </div>
            <p className="text-sm text-slate-400">
              La première plateforme de réseautage dédiée exclusivement au monde académique.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Accueil</a></li>
              <li><a href="#fonctionnalites" className="hover:text-white transition-colors">Fonctionnalités</a></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Se connecter</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">S'inscrire</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Ressources</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">À propos</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Légal</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Conditions Générales (CGU)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Politique de confidentialité</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto text-sm text-slate-500 text-center">
          © {new Date().getFullYear()} Mini LinkedIn Académique. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
