import { useState } from 'react';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';

interface AISmartSearchProps {
  onSearch: (query: string) => void;
}

export function AISmartSearch({ onSearch }: AISmartSearchProps) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    onSearch(query);
    setIsSearching(false);
  };

  const handleQuickSearch = (quickQuery: string) => {
    setQuery(quickQuery);
  };

  return (
    <Card className="p-6 backdrop-blur-sm bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3>AI Smart Matching</h3>
          <p className="text-sm text-muted-foreground">
            Describe what you need, and AI will find the perfect freelancers
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Textarea
            placeholder="E.g., I need a modern landing page for my SaaS product with animations and mobile responsive design..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={4}
            className="bg-white"
            disabled={isSearching}
          />
        </div>

        <Button 
          onClick={handleSearch}
          disabled={!query.trim() || isSearching}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
        >
          {isSearching ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              AI is finding matches...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Find Perfect Match
            </>
          )}
        </Button>

        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Quick searches:</p>
          <div className="flex flex-wrap gap-2">
            {[
              'Mobile app developer',
              'Logo designer',
              'SEO expert',
              'Video editor'
            ].map((quick) => (
              <Badge
                key={quick}
                variant="outline"
                className="cursor-pointer hover:bg-white hover:border-blue-500 transition-colors"
                onClick={() => handleQuickSearch(quick)}
              >
                {quick}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

function Badge({ children, variant, className, onClick }: any) {
  return (
    <span 
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs ${
        variant === 'outline' ? 'border bg-transparent' : 'bg-secondary'
      } ${className}`}
      onClick={onClick}
    >
      {children}
    </span>
  );
}
