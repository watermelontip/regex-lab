import { useState, useMemo, useCallback } from 'react';
import { Header } from './components/Header';

const commonPatterns = [
  { name: '邮箱', pattern: '[\\w.-]+@[\\w.-]+\\.\\w+' },
  { name: '手机号', pattern: '1[3-9]\\d{9}' },
  { name: 'URL', pattern: 'https?://[\\w./-]+' },
  { name: 'IP 地址', pattern: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}' },
  { name: '日期', pattern: '\\d{4}[-/]\\d{1,2}[-/]\\d{1,2}' },
  { name: '中文字符', pattern: '[\\u4e00-\\u9fa5]+' },
  { name: 'HTML 标签', pattern: '<[^>]+>' },
  { name: '十六进制颜色', pattern: '#[0-9a-fA-F]{6}' },
];

const sampleText = `联系方式：
- 邮箱: zhangsan@example.com, lisi@test.cn
- 手机: 13800138000, 15912345678
- 网站: https://example.com, http://test.org/path
- IP: 192.168.1.1, 10.0.0.1
- 日期: 2026-06-11, 2025/12/25
- 颜色: #3b82f6, #ef4444
- 标签: <div>, <span class="test">
- 中文: 你好世界，正则表达式测试`;

function App() {
  const [pattern, setPattern] = useState('[\\w.-]+@[\\w.-]+\\.\\w+');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState(sampleText);
  const [error, setError] = useState<string | null>(null);

  const matches = useMemo(() => {
    if (!pattern.trim() || !text.trim()) {
      setError(null);
      return [];
    }
    try {
      const regex = new RegExp(pattern, flags);
      const results: { match: string; index: number; groups?: string[] }[] = [];
      let match;
      if (flags.includes('g')) {
        while ((match = regex.exec(text)) !== null) {
          results.push({ match: match[0], index: match.index, groups: match.slice(1) });
          if (!match[0]) break;
        }
      } else {
        match = regex.exec(text);
        if (match) results.push({ match: match[0], index: match.index, groups: match.slice(1) });
      }
      setError(null);
      return results;
    } catch (e) {
      setError(e instanceof Error ? e.message : '无效的正则表达式');
      return [];
    }
  }, [pattern, flags, text]);

  const highlightedText = useMemo(() => {
    if (matches.length === 0) return text;
    let result = '';
    let lastIndex = 0;
    for (const m of matches) {
      result += text.slice(lastIndex, m.index);
      result += `<mark class="bg-primary-200 dark:bg-primary-800/50 rounded px-0.5">${m.match}</mark>`;
      lastIndex = m.index + m.match.length;
    }
    result += text.slice(lastIndex);
    return result;
  }, [text, matches]);

  const toggleFlag = useCallback((flag: string) => {
    setFlags(prev => prev.includes(flag) ? prev.replace(flag, '') : prev + flag);
  }, []);

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent mb-3">正则表达式测试</h2>
          <p className="text-dark-500 dark:text-dark-400 max-w-xl mx-auto">实时匹配、高亮显示、常用模式库</p>
        </div>

        {/* Pattern input */}
        <div className="glass-card p-4 sm:p-6 mb-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-dark-500">正则表达式:</span>
            <span className="text-red-500 font-mono">/</span>
            <input type="text" value={pattern} onChange={(e) => setPattern(e.target.value)}
              placeholder="输入正则表达式..."
              className={`flex-1 px-3 py-2 rounded-lg bg-dark-50 dark:bg-dark-900 border ${error ? 'border-red-300 dark:border-red-700' : 'border-dark-200 dark:border-dark-700 focus:border-primary-500'} focus:ring-2 focus:ring-primary-500/20 outline-none font-mono text-sm text-dark-800 dark:text-dark-200 transition-all`} />
            <span className="text-red-500 font-mono">/</span>
            <div className="flex gap-1">
              {['g', 'i', 'm', 's'].map(f => (
                <button key={f} onClick={() => toggleFlag(f)}
                  className={`w-8 h-8 rounded text-xs font-mono transition-all ${flags.includes(f) ? 'bg-primary-500 text-white' : 'bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

          {/* Common patterns */}
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-dark-400 self-center">常用:</span>
            {commonPatterns.map(p => (
              <button key={p.name} onClick={() => setPattern(p.pattern)}
                className="px-2 py-1 text-xs rounded-full bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Text input */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-3">测试文本</h3>
            <textarea value={text} onChange={(e) => setText(e.target.value)}
              className="w-full min-h-[250px] p-4 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none resize-y font-mono text-sm leading-relaxed text-dark-800 dark:text-dark-200 transition-all"
              spellCheck={false} />
          </div>

          {/* Highlighted result */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-3">匹配结果</h3>
            <div className="min-h-[250px] p-4 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 overflow-auto font-mono text-sm leading-relaxed text-dark-800 dark:text-dark-200 whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: highlightedText }} />
          </div>
        </div>

        {/* Matches list */}
        <div className="glass-card p-4 sm:p-6 mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300">匹配详情</h3>
            <span className="text-xs text-dark-400">找到 {matches.length} 个匹配</span>
          </div>
          {matches.length === 0 ? (
            <div className="flex items-center justify-center h-16 text-dark-400"><p className="text-sm">无匹配结果</p></div>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {matches.map((m, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-dark-50 dark:bg-dark-900">
                  <span className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xs font-medium text-primary-600 dark:text-primary-400">{i + 1}</span>
                  <div className="flex-1">
                    <p className="font-mono text-sm text-dark-800 dark:text-dark-200">"{m.match}"</p>
                    <p className="text-[10px] text-dark-400">位置: {m.index} · 长度: {m.match.length}</p>
                  </div>
                  {m.groups && m.groups.length > 0 && (
                    <div className="text-xs text-dark-400">分组: {m.groups.map((g, j) => `$${j + 1}="${g}"`).join(', ')}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <footer className="text-center py-8 border-t border-dark-200 dark:border-dark-800">
          <p className="text-xs text-dark-400 dark:text-dark-500">
            RegexLab — 正则表达式测试工具 · 数据在浏览器本地处理 ·{' '}
            <a href="https://github.com/watermelontip/regex-lab" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-400 transition-colors">GitHub</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
export default App;