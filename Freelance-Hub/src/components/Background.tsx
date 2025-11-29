export function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Animated gradient orbs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]"></div>
      
      {/* Geometric shapes */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 border border-blue-200 rounded-lg rotate-12 opacity-20"></div>
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 border border-purple-200 rounded-full opacity-20"></div>
      
      {/* Floating dots */}
      <div className="absolute top-1/3 left-1/2 w-2 h-2 bg-blue-400 rounded-full opacity-40"></div>
      <div className="absolute top-2/3 left-1/3 w-3 h-3 bg-purple-400 rounded-full opacity-30"></div>
      <div className="absolute top-1/2 right-1/3 w-2 h-2 bg-indigo-400 rounded-full opacity-40"></div>
      
      {/* Gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"></div>
    </div>
  );
}
