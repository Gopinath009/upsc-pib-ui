"use client";
import { useEffect, useState } from "react";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "./firebase";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

export default function Home() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [timeFrame, setTimeFrame] = useState("All");
  const [expandedArticle, setExpandedArticle] = useState(null);

  useEffect(() => {
    async function fetchArticles() {
      try {
        const q = query(collection(db, "articles")); 
        const querySnapshot = await getDocs(q);
        
        const fetchedData = [];
        querySnapshot.forEach((doc) => {
          fetchedData.push({ id: doc.id, ...doc.data() });
        });

        setArticles(fetchedData.reverse());
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data: ", error);
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);

  const uniqueCategories = ["All", ...new Set(articles.map(a => a.category).filter(Boolean))];

  const checkTimeFrame = (dateString, frame) => {
    if (frame === "All") return true;
    if (!dateString || dateString === "No Date Found" || dateString === "No Date" || !dateString.includes("-")) {
      return false;
    }
    const [year, month, day] = dateString.split("-").map(Number);
    const articleDate = new Date(year, month - 1, day); 
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (frame === "Today") {
      return articleDate.getTime() === today.getTime();
    }
    if (frame === "Week") {
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(today.getDate() - 7);
      return articleDate >= sevenDaysAgo && articleDate <= today;
    }
    if (frame === "Year") {
      return articleDate.getFullYear() === today.getFullYear();
    }
    return true;
  };

  const filteredArticles = articles.filter(article => {
    const searchLower = searchTerm.toLowerCase();
    const summaryLower = (article.summary || "").toLowerCase();
    const categoryLower = (article.category || "").toLowerCase();
    
    const matchSearch = summaryLower.includes(searchLower) || categoryLower.includes(searchLower);
    const matchCategory = selectedCategory === "All" || article.category === selectedCategory;
    const matchTime = checkTimeFrame(article.date, timeFrame);

    return matchSearch && matchCategory && matchTime;
  });

  // 🎨 Dynamic Colors for 2D Badges
  const getCategoryStyle = (category) => {
    const styles = {
      "Polity & Governance": "bg-blue-100 text-blue-700 border-blue-200",
      "Economy": "bg-emerald-100 text-emerald-700 border-emerald-200",
      "Science & Tech": "bg-purple-100 text-purple-700 border-purple-200",
      "International Relations": "bg-pink-100 text-pink-700 border-pink-200",
      "Environment & Ecology": "bg-teal-100 text-teal-700 border-teal-200",
      "Defense & Security": "bg-orange-100 text-orange-700 border-orange-200",
      "Social Issues": "bg-rose-100 text-rose-700 border-rose-200",
      "Miscellaneous": "bg-slate-100 text-slate-700 border-slate-200"
    };
    return styles[category] || "bg-indigo-100 text-indigo-700 border-indigo-200";
  };

  // ==========================================
  // 🌟 1. THE LANDING PAGE (ATTRACTIVE HERO)
  // ==========================================
  if (!showDashboard) {
    return (
      <main className="min-h-screen bg-[#0f172a] text-white font-sans overflow-hidden relative flex flex-col">
        {/* Background Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/30 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/30 blur-[120px] rounded-full pointer-events-none"></div>

        <header className="px-8 py-6 flex justify-between items-center relative z-10">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-emerald-500 text-white px-3 py-1.5 rounded-lg font-black text-sm tracking-widest shadow-lg">BS</div>
            <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Bharat Statistics</span>
          </div>
        </header>

        <div className="flex-grow flex flex-col items-center justify-center px-6 text-center max-w-5xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-emerald-400 mb-8 uppercase tracking-widest backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            System Live & Auto-Updating
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white mb-6 leading-tight">
            UPSC Prep, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">On Auto-Pilot.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl font-medium leading-relaxed">
            Extracts daily PIB updates, processes them through an advanced AI engine, and delivers visually engaging, exam-ready data cards.
          </p>
          
          <button 
            onClick={() => setShowDashboard(true)}
            className="group bg-white text-slate-900 px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,255,255,0.3)] flex items-center gap-3"
          >
            Launch Dashboard <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      </main>
    );
  }

  // ==========================================
  // 📊 2. THE DASHBOARD VIEW (VIBRANT 2D CARDS)
  // ==========================================
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-200">
      
      {/* 🧭 Navbar */}
      <nav className="bg-white/80 backdrop-blur-lg border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => setShowDashboard(false)} className="text-slate-400 hover:text-slate-900 font-bold text-xl transition-colors">←</button>
          <div className="h-6 w-px bg-slate-300 hidden md:block"></div>
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-600 to-emerald-500 text-white px-2.5 py-1 rounded-md font-black text-xs tracking-widest shadow-md">BS</div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 hidden md:block">
              Bharat Statistics <span className="text-slate-400 font-medium">| Dashboard</span>
            </h1>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="relative flex items-center">
            <button className="text-slate-400 font-bold cursor-not-allowed">Mock MCQs</button>
            <span className="absolute -top-2 -right-4 bg-gradient-to-r from-pink-500 to-orange-400 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">Soon</span>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        
        {/* 🎛️ Glassmorphic Control Panel */}
        <div className="mb-10 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full relative flex-grow">
            <span className="absolute left-4 top-3 text-slate-400">🔍</span>
            <input 
              type="text" 
              placeholder="Search data, ministries, or topics..." 
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-medium transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            className="w-full md:w-64 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-bold text-slate-700 cursor-pointer"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {uniqueCategories.map(cat => (
              <option key={cat} value={cat}>{cat === "All" ? "🌍 All Subjects" : cat}</option>
            ))}
          </select>

          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {["All", "Today", "Week", "Year"].map(tab => (
              <button 
                key={tab}
                onClick={() => setTimeFrame(tab)}
                className={`px-5 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${
                  timeFrame === tab 
                  ? "bg-white text-blue-600 shadow-sm" 
                  : "bg-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab === "All" ? "All Time" : tab === "Today" ? "Daily" : tab === "Week" ? "Weekly" : "Yearly"}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="h-10 w-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          
          /* 📄 Vibrant 2D Infographic Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
            {filteredArticles.map((article) => (
              <div 
                key={article.id} 
                className="bg-white rounded-2xl h-[380px] flex flex-col overflow-hidden border-2 border-slate-100 hover:border-blue-200 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 group relative"
              >
                {/* 2D Style Top Bar */}
                <div className="h-2 w-full bg-gradient-to-r from-blue-400 to-emerald-400"></div>

                <div className="px-6 py-5 flex justify-between items-start border-b border-slate-50">
                  <span className={`text-[11px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest border ${getCategoryStyle(article.category)}`}>
                    {article.category || "General"}
                  </span>
                  <span className="bg-slate-100 text-slate-500 px-2 py-1 rounded-md text-xs font-bold">
                    📅 {article.date || "No Date"}
                  </span>
                </div>

                <div className="px-6 py-4 flex-grow overflow-hidden relative">
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white via-white to-transparent pointer-events-none z-10"></div>
                  
                  {/* Clean Content Formatting */}
                  <div className="prose prose-sm prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 font-medium text-slate-600">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                      {article.summary.substring(0, 300) + "..."}
                    </ReactMarkdown>
                  </div>
                </div>
                
                <div className="px-6 py-4 mt-auto border-t border-slate-50 bg-slate-50/50">
                  <button 
                    onClick={() => setExpandedArticle(article)}
                    className="w-full bg-white border-2 border-slate-200 text-slate-700 py-2.5 rounded-xl font-bold group-hover:border-blue-500 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    Open Data Card <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </button>
                </div>
              </div>
            ))}
            
            {filteredArticles.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center">
                <div className="text-6xl mb-4">📭</div>
                <p className="text-slate-500 text-xl font-bold">No data cards found for this filter.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 🇮🇳 THE AUTHENTIC PIB MODAL (Remains Professional for Reading) */}
      {expandedArticle && (
        <div className="fixed inset-0 z-50 flex justify-center bg-slate-900/60 backdrop-blur-md sm:p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-4xl min-h-screen sm:min-h-[auto] sm:my-auto sm:rounded-2xl shadow-2xl flex flex-col relative animate-in fade-in zoom-in-95 duration-200 border-t-8 border-orange-500 overflow-hidden">
            
            <button 
              onClick={() => setExpandedArticle(null)} 
              className="absolute top-4 right-4 bg-slate-100 text-slate-600 px-4 py-1.5 text-xs font-black rounded-full hover:bg-slate-800 hover:text-white transition-colors z-10 shadow-sm"
            >
              ✕ CLOSE
            </button>

            <div className="px-6 md:px-12 py-6 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4 bg-[#fffaf5]">
              <img src="/ph202183101.png" alt="Azadi Ka Amrit Mahotsav" className="h-16 object-contain"/>
              <div className="text-center md:text-right">
                <h2 className="text-lg md:text-xl font-bold text-slate-800 font-serif">Press Information Bureau</h2>
                <h3 className="text-sm text-slate-500 font-medium">Government of India</h3>
              </div>
            </div>

            <div className="px-6 md:px-16 pt-10 pb-4 text-center">
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 mb-6 font-serif leading-snug">
                {expandedArticle.title}
              </h1>
              <div className="inline-block border border-slate-200 bg-slate-50 rounded-full py-1.5 px-6">
                <p className="text-slate-500 text-sm font-semibold">
                  Posted On: <span className="font-bold text-slate-800">{expandedArticle.date || "N/A"}</span>
                </p>
              </div>
            </div>

            <div className="px-6 md:px-16 pb-12 prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-800 text-slate-700 font-serif leading-relaxed prose-table:w-full prose-table:border-collapse prose-td:border prose-td:border-slate-300 prose-th:bg-slate-100 prose-th:border prose-th:border-slate-300 prose-th:p-4 prose-td:p-4 prose-th:text-left prose-th:font-bold prose-table:rounded-lg prose-table:overflow-hidden">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {expandedArticle.summary}
              </ReactMarkdown>
            </div>

            <div className="bg-slate-50 p-6 border-t border-slate-200 text-center mt-auto">
              <a href={expandedArticle.link} target="_blank" rel="noopener noreferrer" className="inline-block bg-white border border-slate-300 text-slate-700 px-6 py-2 rounded-lg text-sm font-bold hover:border-slate-800 hover:text-slate-900 transition-all shadow-sm">
                View Original PR on PIB ↗
              </a>
            </div>
            
          </div>
        </div>
      )}

    </main>
  );
}