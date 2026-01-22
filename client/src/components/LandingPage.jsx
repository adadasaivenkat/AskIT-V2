import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { SignInButton, SignUpButton, useUser, SignedIn, SignedOut, useSignIn, useSignUp, useClerk } from '@clerk/clerk-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ModeToggle } from './mode-toggle';
import { ArrowRight, Check, MessageSquare, FileText, Mic, Download, Lock, ChevronRight, Menu, X, UploadCloud, Linkedin, Github, Mail } from 'lucide-react';

const features = [
  {
    icon: <FileText className="h-6 w-6 text-blue-600" />,
    title: "Verified RAG Knowledge Base",
    description: "Answers retrieved from admin-uploaded documents using Retrieval-Augmented Generation (RAG) for 100% trust."
  },
  {
    icon: <MessageSquare className="h-6 w-6 text-blue-600" />,
    title: "Hybrid Search Logic",
    description: "Our dual-engine approach combines keyword matching and semantic search for unparalleled accuracy."
  },
  {
    icon: <UploadCloud className="h-6 w-6 text-blue-600" />,
    title: "Admin Portal Control",
    description: "A streamlined portal for uploading and managing your organization's internal knowledge base."
  },
  {
    icon: <Lock className="h-6 w-6 text-blue-600" />,
    title: "Enterprise Security",
    description: "Role-based access ensures your private data stays protected while fueling your internal AI."
  },
  {
    icon: <Check className="h-6 w-6 text-blue-600" />,
    title: "Intelligent Fallback",
    description: "If your docs don't have the answer, Gemini AI seamlessly branches to the web to keep you moving."
  },
  {
    icon: <Download className="h-6 w-6 text-blue-600" />,
    title: "Transcript Exports",
    description: "Save and share entire RAG-powered conversations as professional PDF documents with one click."
  }
];

const testimonials = [
  {
    quote: "The ability to distinguish between verified internal answers and web results is a game changer for our compliance.",
    author: "V G Gayathri",
    role: "Compliance Manager"
  },
  {
    quote: "It's the perfect blend. Verified internal data when available, powerful web search when needed.",
    author: "Sai Venkat Adada",
    role: "Tech Lead"
  },
  {
    quote: "Uploading our policy PDFs was simple, and now employees get instant, starred answers.",
    author: "Ch Sai Bhaskar",
    role: "HR Director"
  }
];

function AuthButtons({ variant = 'default' }) {
  const { signOut } = useUser();
  const { openSignIn, openSignUp } = useClerk();
  const navigate = useNavigate();

  const handleSignIn = () => {
    openSignIn({
      afterSignInUrl: '/chat',
      afterSignUpUrl: '/chat'
    });
  };

  const handleSignUp = () => {
    openSignUp({
      afterSignInUrl: '/chat',
      afterSignUpUrl: '/chat'
    });
  };

  if (variant === 'hero') {
    return (
      <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
        <Button
          onClick={handleSignUp}
          className="px-8 py-6 text-lg font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          Get Started
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
        <Button
          className="px-8 py-6 text-lg font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40"
          onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
        >
          How It Works
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Button
        variant="ghost"
        className="px-6 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40"
        onClick={handleSignIn}
      >
        Sign In
      </Button>
      <Button
        className="px-6 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700"
        onClick={handleSignUp}
      >
        Get Started
      </Button>
    </div>
  );
}

export function LandingPage() {
  const { isSignedIn } = useUser();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Redirect to chat if user is signed in
  useEffect(() => {
    if (isSignedIn) {
      navigate('/chat');
    }
  }, [isSignedIn, navigate]);

  return (
    <div className="min-h-screen w-full bg-white dark:bg-gray-950">
      {/* Navigation */}
      <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <img src="/AskIT.png" alt="AskIT Logo" className="h-8 w-8 rounded-lg object-contain" />
              <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                AskIT
              </span>
            </Link>
            <div className="flex items-center gap-6">
              <SignedOut>
                <div className="hidden md:flex items-center gap-6">
                  <a href="#features" className="text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors">How It Works</a>
                  <a href="#testimonials" className="text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors">Reviews</a>
                </div>
                <div className="hidden md:flex items-center gap-4">
                  <AuthButtons />
                  <ModeToggle />
                </div>

                {/* Mobile Menu Button */}
                <div className="md:hidden flex items-center gap-4">
                  <ModeToggle />
                  <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/20 dark:hover:text-blue-300">
                    {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                  </Button>
                </div>
              </SignedOut>
              <SignedIn>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/chat">Go to Dashboard</Link>
                </Button>
              </SignedIn>
            </div>
          </nav>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-100 dark:border-gray-800 py-4"
            >
              <div className="flex flex-col space-y-4 pb-4">
                <a
                  href="#features"
                  className="px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Features
                </a>
                <a
                  href="#testimonials"
                  className="px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Reviews
                </a>
                <div className="px-4 pt-2">
                  <AuthButtons />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </header >

      {/* Hero Section */}
      < section className="relative overflow-hidden" >
        <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)]"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 mb-6"
            >
              <span className="h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
              RAG-Powered AI Knowledge Base
            </motion.div>
            <motion.h1
              className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-gray-900 dark:text-white mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Your Intelligent
              <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent"> Verified RAG </span>
              Knowledge Base
            </motion.h1>
            <motion.p
              className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Ask confidently with our advanced RAG engine that prioritizes admin-verified documents. If the answer isn't in our database, we intelligently search the web using Gemini AI.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <AuthButtons variant="hero" />
              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                Secure • Verified • Intelligent
              </p>
            </motion.div>
          </div>

          <motion.div
            className="mt-8 md:mt-12 rounded-2xl bg-gradient-to-br from-blue-50 to-white dark:from-gray-800 dark:to-gray-900 p-0.5 shadow-xl shadow-blue-500/10"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="rounded-[14px] bg-white dark:bg-gray-900 p  -1 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                <div className="flex space-x-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 font-medium">U</div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="mt-6 flex items-start space-x-4">
                  <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium">AI</div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-blue-100 dark:bg-gray-800 rounded w-3/4"></div>
                    <div className="h-4 bg-blue-50 dark:bg-gray-800/50 rounded w-5/6"></div>
                    <div className="h-4 bg-blue-50 dark:bg-gray-800/50 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section >

      {/* Features Section */}
      < section id="features" className="py-10 bg-blue-50 dark:bg-gray-900/50 border-y border-blue-100 dark:border-gray-800" >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">Powerful Features</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">Everything you need to be more productive and efficient</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="group bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-900/50 transition-all duration-300 shadow-sm hover:shadow-md dark:shadow-gray-900/20"
              >
                <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section >

      {/* Testimonials Section */}
      < section id="testimonials" className="py-10 bg-gray-50 dark:bg-gray-900/50" >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">Trusted by Professionals</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">See what our users say about their experience</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800"
              >
                <div className="flex items-center mb-4 text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm italic mb-6">"{testimonial.quote}"</p>
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium">
                    {testimonial.author.charAt(0)}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{testimonial.author}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section >

      {/* Footer */}
      <footer className="w-full bg-white dark:bg-gray-950 border-t border-slate-100 dark:border-gray-800 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex justify-center gap-6 mb-4">
            <a
              href="https://www.linkedin.com/in/adadasaivenkat"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-blue-600 transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
            <a
              href="https://github.com/adadasaivenkat"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>
            <a
              href="mailto:adadasaivenkat0109@gmail.com"
              className="text-slate-400 hover:text-red-500 transition-colors"
              aria-label="Gmail"
            >
              <Mail size={20} />
            </a>
          </div>
          <div className="text-xs text-slate-400">
            © {new Date().getFullYear()} AskIT. All rights reserved.
          </div>
        </div>
      </footer>
    </div >
  );
}

export default LandingPage;
