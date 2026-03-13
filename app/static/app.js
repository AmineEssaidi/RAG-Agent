const fileInput = document.getElementById('fileInput');
const indexBtn = document.getElementById('indexBtn');
const urlInput = document.getElementById('urlInput');
const indexUrlBtn = document.getElementById('indexUrlBtn');
const textInput = document.getElementById('textInput');
const textSourceInput = document.getElementById('textSource');
const indexTextBtn = document.getElementById('indexTextBtn');
const indexStatus = document.getElementById('indexStatus');

const askBtn = document.getElementById('askBtn');
const queryInput = document.getElementById('query');
const strategyInput = document.getElementById('strategy');
const topKInput = document.getElementById('topK');
const sourceFilterInput = document.getElementById('sourceFilter');
const answerBlock = document.getElementById('answerBlock');
const answerEl = document.getElementById('answer');
const metricsEl = document.getElementById('metrics');
const sourcesEl = document.getElementById('sources');

// Batch upload button
const batchIndexBtn = document.getElementById('batchIndexBtn');
if (batchIndexBtn) {
  batchIndexBtn.addEventListener('click', handleBatchUpload);
}

// Compare button
const compareBtn = document.getElementById('compareBtn');
if (compareBtn) {
  compareBtn.addEventListener('click', runComparison);
}

// Copy answer button
const copyAnswerBtn = document.getElementById('copyAnswerBtn');
if (copyAnswerBtn) {
  copyAnswerBtn.addEventListener('click', copyAnswer);
}

// Export buttons
const exportMarkdownBtn = document.getElementById('exportMarkdownBtn');
const exportJsonBtn = document.getElementById('exportJsonBtn');

if (exportMarkdownBtn) {
  exportMarkdownBtn.addEventListener('click', () => {
    const format = document.getElementById('exportFormat');
    if (format) format.value = 'markdown';
    exportAnswer();
  });
}

if (exportJsonBtn) {
  exportJsonBtn.addEventListener('click', () => {
    const format = document.getElementById('exportFormat');
    if (format) format.value = 'json';
    exportAnswer();
  });
}

// KB Search button
const kbSearchBtn = document.getElementById('kbSearchBtn');
if (kbSearchBtn) {
  kbSearchBtn.addEventListener('click', searchKB);
  // Also allow Enter key in search input
  const kbSearchInput = document.getElementById('kbSearchInput');
  if (kbSearchInput) {
    kbSearchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') searchKB();
    });
  }
}

// Clear KB button
const clearKbBtn = document.getElementById('clearKbBtn');
if (clearKbBtn) {
  clearKbBtn.addEventListener('click', clearAllKB);
}

// Clear History button
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener('click', clearAllHistory);
}

// Export history buttons
const exportHistoryJsonBtn = document.getElementById('exportHistoryJsonBtn');
const exportHistoryMarkdownBtn = document.getElementById('exportHistoryMarkdownBtn');

if (exportHistoryJsonBtn) {
  exportHistoryJsonBtn.addEventListener('click', () => exportHistory('json'));
}

if (exportHistoryMarkdownBtn) {
  exportHistoryMarkdownBtn.addEventListener('click', () => exportHistory('markdown'));
}

// Compare query input - allow Enter to compare
const compareQuery = document.getElementById('compareQuery');
if (compareQuery) {
  compareQuery.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) runComparison();
  });
}

// Clear performance metrics button
const clearMetricsBtn = document.getElementById('clearMetricsBtn');
if (clearMetricsBtn) {
  clearMetricsBtn.addEventListener('click', clearPerformanceMetrics);
}

indexBtn.addEventListener('click', async () => {
  const file = fileInput.files?.[0];
  if (!file) {
    indexStatus.textContent = '❌ Please select a file first.';
    return;
  }

  indexStatus.textContent = '⏳ Indexing...';
  const form = new FormData();
  form.append('file', file);

  try {
    const res = await fetch('/api/index', {
      method: 'POST',
      body: form,
    });
    
    console.log('Index response status:', res.status);
    
    const data = await res.json();
    console.log('Index response data:', data);
    
    if (!res.ok) {
      const errorMsg = data.detail || JSON.stringify(data);
      throw new Error(errorMsg);
    }
    indexStatus.textContent = `✅ ${data.message} | Chunks: ${data.indexed_chunks}`;
    showNotification(`Indexed ${file.name}! (${data.indexed_chunks} chunks)`, 'success');
  } catch (error) {
    console.error('Indexing error:', error);
    indexStatus.textContent = `❌ Error: ${error.message}`;
    showNotification(`Indexing failed: ${error.message}`, 'error');
  }
});

indexUrlBtn.addEventListener('click', async () => {
  const url = urlInput.value.trim();
  if (!url) {
    indexStatus.textContent = '❌ Please enter a URL first.';
    return;
  }

  indexStatus.textContent = '⏳ Indexing URL...';
  try {
    const res = await fetch('/api/index/url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'URL indexing failed.');
    }
    indexStatus.textContent = `✅ ${data.message} | Chunks: ${data.indexed_chunks}`;
    showNotification(`Indexed URL! (${data.indexed_chunks} chunks)`, 'success');
  } catch (error) {
    console.error('URL indexing error:', error);
    indexStatus.textContent = `❌ Error: ${error.message}`;
    showNotification(`URL indexing failed: ${error.message}`, 'error');
  }
});

indexTextBtn.addEventListener('click', async () => {
  const text = textInput.value.trim();
  const source = textSourceInput.value.trim() || 'manual_input';
  if (!text) {
    indexStatus.textContent = '❌ Please paste text first.';
    return;
  }

  indexStatus.textContent = '⏳ Indexing text...';
  try {
    const res = await fetch('/api/index/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Text indexing failed.');
    }
    indexStatus.textContent = `✅ ${data.message} | Chunks: ${data.indexed_chunks}`;
    showNotification(`Indexed text! (${data.indexed_chunks} chunks)`, 'success');
    textInput.value = '';
  } catch (error) {
    console.error('Text indexing error:', error);
    indexStatus.textContent = `❌ Error: ${error.message}`;
    showNotification(`Text indexing failed: ${error.message}`, 'error');
  }
});

askBtn.addEventListener('click', async () => {
  const query = queryInput.value.trim();
  if (!query) {
    answerEl.textContent = 'Please type a query.';
    answerBlock.classList.remove('hidden');
    return;
  }

  answerEl.textContent = 'Generating response...';
  answerBlock.classList.remove('hidden');

  const sourceFilter = sourceFilterInput.value.trim();

  const payload = {
    query,
    strategy: strategyInput.value,
    top_k: Number(topKInput.value || 5),
    metadata_filter: sourceFilter ? { source: sourceFilter } : null,
  };

  try {
    const res = await fetch('/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Query failed.');
    }

    // Display answer
    answerEl.textContent = data.answer;

    // Calculate groundedness percentage
    const groundedness = data.groundedness_score ?? 0;
    const groundednessPercent = Math.round(groundedness * 100);
    
    // Determine hallucination risk level (inverse of groundedness)
    let riskLevel = 'Low';
    if (groundednessPercent < 30) riskLevel = 'High';
    else if (groundednessPercent < 60) riskLevel = 'Medium';
    
    // Display grounding validation
    const groundingIndicator = document.getElementById('groundingIndicator');
    const groundingLabel = document.getElementById('groundingLabel');
    const groundingScore = document.getElementById('groundingScore');
    const groundingExpl = document.getElementById('groundingExplanation');
    
    if (data.retrieval_count > 0) {
      groundingIndicator.classList.remove('hidden');
      if (riskLevel !== 'Low') {
        groundingIndicator.classList.add('hallucination-risk');
      } else {
        groundingIndicator.classList.remove('hallucination-risk');
      }
      
      groundingLabel.textContent = '✓ Grounded Response:';
      groundingScore.textContent = groundednessPercent + '%';
      groundingExpl.textContent = 
        riskLevel === 'Low' 
          ? 'Answer is well-grounded in retrieved sources with low hallucination risk.'
          : riskLevel === 'Medium'
          ? 'Answer is partially grounded. Cross-reference with sources below.'
          : 'Answer has high hallucination risk. Retrieved context may be insufficient for this query.';
    } else {
      groundingIndicator.classList.add('hidden');
    }

    // Update metrics
    document.getElementById('retrievalCount').textContent = data.retrieval_count;
    document.getElementById('groundednessValue').textContent = groundednessPercent + '%';
    document.getElementById('hallucinationRisk').textContent = riskLevel;

    // Display sources
    sourcesEl.innerHTML = '';
    const noSources = document.getElementById('noSources');
    
    if (!data.sources?.length) {
      noSources.classList.remove('hidden');
      return;
    }
    
    noSources.classList.add('hidden');
    data.sources.forEach((source, i) => {
      const li = document.createElement('li');
      li.className = 'source-item';
      
      // Build HTML with proper formatting
      let html = `<div class="source-header">`;
      html += `<span class="source-number">${i + 1}</span>`;
      html += `<span class="source-label">${escapeHtml(source.source)}</span>`;
      
      if (source.score !== null && source.score !== undefined) {
        html += `<span class="source-score">Similarity: ${source.score.toFixed(4)}</span>`;
      }
      html += `</div>`;
      
      // Show full content without aggressive truncation
      const contentPreview = source.content.substring(0, 600);
      const isLongContent = source.content.length > 600;
      html += `<div class="source-content">${escapeHtml(contentPreview)}${isLongContent ? '...' : ''}</div>`;
      
      li.innerHTML = html;
      sourcesEl.appendChild(li);
    });

    // Helper to escape HTML in content
    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

  } catch (error) {
    answerEl.textContent = `Error: ${error.message}`;
  }
});

/* ==========================================
   UTILITY FUNCTIONS
   ========================================== */

/**
 * Show notification message to user
 * @param {string} message - Message to display
 * @param {string} type - Type: success, error, info
 */
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    z-index: 10000;
    animation: slideInRight 0.3s ease;
    font-weight: 600;
  `;

  if (type === 'success') {
    notification.style.background = 'rgba(0, 255, 136, 0.2)';
    notification.style.border = '1px solid rgba(0, 255, 136, 0.5)';
    notification.style.color = '#00ff88';
  } else if (type === 'error') {
    notification.style.background = 'rgba(255, 23, 68, 0.2)';
    notification.style.border = '1px solid rgba(255, 23, 68, 0.5)';
    notification.style.color = '#ff1744';
  } else {
    notification.style.background = 'rgba(100, 200, 255, 0.2)';
    notification.style.border = '1px solid rgba(100, 200, 255, 0.5)';
    notification.style.color = '#64c8ff';
  }

  notification.textContent = message;
  document.body.appendChild(notification);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 4000);
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 */
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showNotification('Copied to clipboard!', 'success');
  }).catch(() => {
    showNotification('Failed to copy', 'error');
  });
}

/**
 * Handle batch file upload for knowledge base
 */
async function handleBatchUpload() {
  const batchFileInput = document.getElementById('batchFileInput');
  const files = batchFileInput.files;

  if (files.length === 0) {
    showNotification('Please select files first', 'info');
    return;
  }

  const progressEl = document.getElementById('batchProgress');
  progressEl.classList.remove('hidden');

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    progressEl.textContent = `Uploading ${i + 1}/${files.length}: ${file.name}...`;

    try {
      const form = new FormData();
      form.append('file', file);

      const res = await fetch('/api/index', {
        method: 'POST',
        body: form,
      });

      if (res.ok) {
        const data = await res.json();
        successCount++;
      } else {
        errorCount++;
      }
    } catch (error) {
      errorCount++;
    }
  }

  progressEl.textContent = `Upload complete: ${successCount} successful, ${errorCount} failed`;
  showNotification(`Batch upload complete: ${successCount} files indexed`, 'success');

  // Clear input
  batchFileInput.value = '';
}

/**
 * Run strategy comparison
 */
async function runComparison() {
  const query = document.getElementById('compareQuery').value.trim();

  if (!query) {
    showNotification('Please enter a query for comparison', 'info');
    return;
  }

  const resultsContainer = document.getElementById('comparisonResults');
  resultsContainer.classList.remove('hidden');
  resultsContainer.innerHTML = '<p style="color: var(--text-secondary);">Running comparison...</p>';

  try {
    const response = await fetch('/api/compare/strategies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error('Comparison failed');
    }

    const data = await response.json();

    // Display comparison results
    let html = '<div class="comparison-grid">';

    for (const [strategy, result] of Object.entries(data.strategies)) {
      const groundedness = ((result.groundedness_score || 0) * 100).toFixed(0);
      html += `
        <div class="comparison-card">
          <h3>${strategy.replace(/_/g, ' ').toUpperCase()}</h3>
          <div class="comparison-content">
            <div class="comparison-answer">${result.answer}</div>
            <div class="comparison-metrics">
              <p>Grounding: <strong>${groundedness}%</strong></p>
              <p>Retrieved: <strong>${result.retrieval_count}</strong> chunks</p>
            </div>
          </div>
        </div>
      `;
    }

    html += '</div>';

    // Add summary
    html += `
      <div class="comparison-summary">
        <p>Best Strategy: <strong>${data.best_strategy}</strong></p>
      </div>
    `;

    resultsContainer.innerHTML = html;
    showNotification('Comparison complete!', 'success');
  } catch (error) {
    resultsContainer.innerHTML = `<p style="color: var(--primary-color);">Error: ${error.message}</p>`;
    showNotification('Comparison failed', 'error');
  }
}

/**
 * Export current answer
 */
async function exportAnswer() {
  const format = document.getElementById('exportFormat').value || 'markdown';
  const answer = document.getElementById('answer').textContent;
  const query = document.getElementById('query').value;

  if (!answer || answer.includes('Please type a query')) {
    showNotification('No answer to export', 'info');
    return;
  }

  try {
    const response = await fetch('/api/export/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        answer,
        format,
      }),
    });

    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `answer.${format === 'markdown' ? 'md' : format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showNotification(`Answer exported as ${format}!`, 'success');
    }
  } catch (error) {
    showNotification('Error exporting answer', 'error');
  }
}

/**
 * Copy answer to clipboard with formatting
 */
function copyAnswer() {
  const answer = document.getElementById('answer').textContent;
  if (!answer || answer.includes('Please type a query')) {
    showNotification('No answer to copy', 'info');
    return;
  }
  copyToClipboard(answer);
}

/**
 * Copy source to clipboard
 */
function copySource(index) {
  const sourceItems = document.querySelectorAll('.source-item');
  if (sourceItems[index]) {
    const content = sourceItems[index].textContent;
    copyToClipboard(content);
  }
}

/**
 * Add animation styles dynamically
 */
function addAnimationStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(400px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes slideOutRight {
      from {
        opacity: 1;
        transform: translateX(0);
      }
      to {
        opacity: 0;
        transform: translateX(400px);
      }
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .hidden {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
}

// Initialize animations on page load
document.addEventListener('DOMContentLoaded', addAnimationStyles);

/* ==========================================
   KB MANAGER FUNCTIONS (moved from tabs.js)
   ========================================== */

/**
 * Load and display Knowledge Base statistics
 */
async function loadKBStats() {
    try {
        const response = await fetch('/api/kb/stats');
        const data = await response.json();

        document.getElementById('totalChunks').textContent = data.total_chunks;
        document.getElementById('totalSources').textContent = data.sources.length;
        document.getElementById('dbSize').textContent = (data.size_mb || 0).toFixed(2) + ' MB';
    } catch (error) {
        console.error('Error loading KB stats:', error);
    }
}

/**
 * Load and display indexed sources
 */
async function loadIndexedSources() {
    try {
        const sourcesContainer = document.getElementById('sourcesList');
        if (!sourcesContainer) return;

        const response = await fetch('/api/kb/sources');
        const data = await response.json();

        if (!data.sources || data.sources.length === 0) {
            sourcesContainer.innerHTML = '<p style="color: var(--text-secondary);">No sources indexed yet.</p>';
            return;
        }

        sourcesContainer.innerHTML = data.sources
            .map(
                (source) => `
            <div class="source-item-card">
                <div class="source-info">
                    <div class="source-name">${source.name}</div>
                    <div class="source-meta">
                        ${source.chunk_count} chunks | Type: ${source.input_type}
                    </div>
                </div>
                <button class="source-delete-btn" onclick="deleteSource('${source.name.replace(/'/g, "\\'")}')">
                    Delete
                </button>
            </div>
        `
            )
            .join('');
    } catch (error) {
        console.error('Error loading indexed sources:', error);
    }
}

/**
 * Load and display query history
 */
async function loadQueryHistory() {
    try {
        const historyContainer = document.getElementById('historyList');
        if (!historyContainer) return;

        const response = await fetch('/api/history?limit=50');
        const data = await response.json();

        if (!data.history || data.history.length === 0) {
            historyContainer.innerHTML =
                '<p style="color: var(--text-secondary);">No queries in history yet.</p>';
            return;
        }

        historyContainer.innerHTML = data.history
            .map(
                (item) => `
            <div class="history-item">
                <div class="history-time">${new Date(item.timestamp).toLocaleString()}</div>
                <div class="history-query">${item.query}</div>
                <div class="history-preview">${item.answer.substring(0, 150)}...</div>
                <div style="font-size: 0.85rem; color: var(--text-secondary); margin: 0.5rem 0;">
                    Strategy: <strong>${item.strategy}</strong> | 
                    Grounding: <strong>${(item.groundedness * 100).toFixed(0)}%</strong> | 
                    Retrieved: <strong>${item.retrieval_count}</strong>
                </div>
                <div class="history-actions">
                    <button class="history-btn" onclick="copyToClipboard('${item.answer.replace(/'/g, "\\'")}')">
                        Copy
                    </button>
                    <button class="history-btn" onclick="toggleHistoryFavorite('${item.timestamp}')">
                        ${item.is_favorite ? '★ Unfavorite' : '☆ Favorite'}
                    </button>
                    <button class="history-btn" onclick="deleteHistoryEntry('${item.timestamp}')">
                        Delete
                    </button>
                </div>
            </div>
        `
            )
            .join('');
    } catch (error) {
        console.error('Error loading history:', error);
    }
}

/**
 * Load and display performance statistics
 */
async function loadPerformanceStats() {
    try {
        const response = await fetch('/api/performance/stats');
        const data = await response.json();

        const avgTotalTime = ((data.avg_total_time || 0) * 1000).toFixed(1);
        const qualityPercent = (data.high_quality_percentage || 0).toFixed(0);
        const groundedness = ((data.avg_groundedness || 0) * 100).toFixed(0);

        // Update stat cards
        const totalQueriesEl = document.getElementById('totalQueries');
        const avgTimeEl = document.getElementById('avgTime');
        const qualityScoreEl = document.getElementById('qualityScore');
        const avgGroundingEl = document.getElementById('avgGrounding');

        if (totalQueriesEl) totalQueriesEl.textContent = data.total_queries || 0;
        if (avgTimeEl) avgTimeEl.textContent = avgTotalTime + 'ms';
        if (qualityScoreEl) qualityScoreEl.textContent = qualityPercent + '%';
        if (avgGroundingEl) avgGroundingEl.textContent = groundedness + '%';

        // Display per-strategy stats
        loadStrategyStats(data.by_strategy || {});
    } catch (error) {
        console.error('Error loading performance stats:', error);
    }
}

/**
 * Load and display per-strategy performance stats
 * @param {Object} strategyStats - Strategy performance data
 */
function loadStrategyStats(strategyStats) {
    const strategyContainer = document.getElementById('strategyStats');
    if (!strategyContainer) return;

    if (Object.keys(strategyStats).length === 0) {
        strategyContainer.innerHTML = '<p style="color: var(--text-secondary);">No strategy data yet.</p>';
        return;
    }

    strategyContainer.innerHTML = Object.entries(strategyStats)
        .map(
            ([strategy, stats]) => `
        <div class="strategy-stat-item">
            <span class="strategy-stat-name">${strategy.replace(/_/g, ' ').toUpperCase()}</span>
            <div class="strategy-stat-value">
                <span>Count: <strong>${stats.count || 0}</strong></span>
                <span>Avg Time: <strong>${((stats.avg_time || 0) * 1000).toFixed(0)}ms</strong></span>
                <span>Grounding: <strong>${((stats.avg_groundedness || 0) * 100).toFixed(0)}%</strong></span>
            </div>
        </div>
    `
        )
        .join('');
}

/**
 * Load latency distribution data for chart
 */
async function loadLatencyDistribution() {
    try {
        const response = await fetch('/api/performance/latency');
        const data = await response.json();

        // Calculate averages for display
        const avgEmbedding = data.embedding.length
            ? (data.embedding.reduce((a, b) => a + b, 0) / data.embedding.length).toFixed(0)
            : 0;
        const avgRetrieval = data.retrieval.length
            ? (data.retrieval.reduce((a, b) => a + b, 0) / data.retrieval.length).toFixed(0)
            : 0;
        const avgGeneration = data.generation.length
            ? (data.generation.reduce((a, b) => a + b, 0) / data.generation.length).toFixed(0)
            : 0;

        const latencyChartPlaceholder = document.getElementById('latencyChart');
        if (latencyChartPlaceholder) {
            latencyChartPlaceholder.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1rem; width: 100%;">
                    <div style="text-align: center; padding: 1rem; background: rgba(255, 23, 68, 0.05); border-radius: 8px;">
                        <div style="font-size: 1.5rem; font-weight: bold; color: var(--primary-color);">${avgEmbedding}ms</div>
                        <div style="font-size: 0.85rem; color: var(--text-secondary);">Avg Embedding</div>
                    </div>
                    <div style="text-align: center; padding: 1rem; background: rgba(255, 23, 68, 0.05); border-radius: 8px;">
                        <div style="font-size: 1.5rem; font-weight: bold; color: var(--primary-color);">${avgRetrieval}ms</div>
                        <div style="font-size: 0.85rem; color: var(--text-secondary);">Avg Retrieval</div>
                    </div>
                    <div style="text-align: center; padding: 1rem; background: rgba(255, 23, 68, 0.05); border-radius: 8px;">
                        <div style="font-size: 1.5rem; font-weight: bold; color: var(--primary-color);">${avgGeneration}ms</div>
                        <div style="font-size: 0.85rem; color: var(--text-secondary);">Avg Generation</div>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading latency distribution:', error);
    }
}

/**
 * Load and display system configuration
 */
async function loadSystemConfig() {
    try {
        const configContainer = document.getElementById('configDisplay');
        if (!configContainer) return;

        const response = await fetch('/api/settings/config');
        const data = await response.json();

        configContainer.innerHTML = `
            <div class="config-item">
                <span class="config-label">Chunk Size</span>
                <span class="config-value">${data.chunk_size}</span>
            </div>
            <div class="config-item">
                <span class="config-label">Chunk Overlap</span>
                <span class="config-value">${data.chunk_overlap}</span>
            </div>
            <div class="config-item">
                <span class="config-label">Max Context Chunks</span>
                <span class="config-value">${data.max_context_chunks}</span>
            </div>
            <div class="config-item">
                <span class="config-label">Embedding Model</span>
                <span class="config-value">${data.embedding_model}</span>
            </div>
            <div class="config-item">
                <span class="config-label">Groq Model</span>
                <span class="config-value">${data.groq_model}</span>
            </div>
            <div class="config-item">
                <span class="config-label">Vector Store Collection</span>
                <span class="config-value">${data.collection_name}</span>
            </div>
        `;
    } catch (error) {
        console.error('Error loading system config:', error);
    }
}

/**
 * Search the knowledge base
 */
async function searchKB() {
    const query = document.getElementById('kbSearchInput').value.trim();
    if (!query) {
        showNotification('Please enter a search query', 'info');
        return;
    }

    try {
        const response = await fetch(`/api/kb/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        const resultsContainer = document.getElementById('sourcesList');
        if (!resultsContainer) return;

        if (!data.results || data.results.length === 0) {
            resultsContainer.innerHTML = '<p style="color: var(--text-secondary);">No results found.</p>';
            return;
        }

        resultsContainer.innerHTML = data.results
            .map(
                (result) => `
            <div class="history-item">
                <div class="history-preview">${result.content.substring(0, 200)}...</div>
                <div class="history-meta">
                    <span style="color: var(--primary-color); font-weight: 600;">
                        Source: ${result.source}
                    </span>
                    <span style="color: var(--text-secondary); font-size: 0.85rem;">
                        Similarity: ${(result.score * 100).toFixed(1)}%
                    </span>
                </div>
            </div>
        `
            )
            .join('');
    } catch (error) {
        console.error('Error searching KB:', error);
        showNotification('Error searching knowledge base', 'error');
    }
}

/**
 * Delete a source from the knowledge base
 * @param {string} sourceName - Name of the source to delete
 */
async function deleteSource(sourceName) {
    if (!confirm(`Are you sure you want to delete "${sourceName}"?`)) return;

    try {
        const response = await fetch(`/api/kb/source/${encodeURIComponent(sourceName)}`, {
            method: 'DELETE',
        });
        const data = await response.json();

        if (response.ok) {
            showNotification(`Source "${sourceName}" deleted successfully!`, 'success');
            loadIndexedSources();
            loadKBStats();
        } else {
            showNotification(`Error deleting source: ${data.detail}`, 'error');
        }
    } catch (error) {
        console.error('Error deleting source:', error);
        showNotification('Error deleting source', 'error');
    }
}

/**
 * Clear entire knowledge base
 */
async function clearAllKB() {
    if (!confirm('Are you sure you want to delete ALL sources? This cannot be undone.')) return;

    try {
        const response = await fetch('/api/kb/clear', { method: 'DELETE' });
        const data = await response.json();

        if (response.ok) {
            showNotification('Knowledge base cleared successfully!', 'success');
            loadIndexedSources();
            loadKBStats();
        } else {
            showNotification(`Error clearing KB: ${data.detail}`, 'error');
        }
    } catch (error) {
        console.error('Error clearing KB:', error);
        showNotification('Error clearing knowledge base', 'error');
    }
}

/* ==========================================
   HISTORY FUNCTIONS (moved from tabs.js)
   ========================================== */

/**
 * Toggle favorite status of a history entry
 * @param {string} timestamp - Timestamp of the entry
 */
async function toggleHistoryFavorite(timestamp) {
    try {
        const response = await fetch(`/api/history/favorite/${timestamp}`, { method: 'POST' });

        if (response.ok) {
            loadQueryHistory();
        }
    } catch (error) {
        console.error('Error toggling favorite:', error);
    }
}

/**
 * Delete a history entry
 * @param {string} timestamp - Timestamp of the entry
 */
async function deleteHistoryEntry(timestamp) {
    if (!confirm('Are you sure you want to delete this history entry?')) return;

    try {
        const response = await fetch(`/api/history/${timestamp}`, { method: 'DELETE' });

        if (response.ok) {
            showNotification('History entry deleted', 'success');
            loadQueryHistory();
        }
    } catch (error) {
        console.error('Error deleting history entry:', error);
        showNotification('Error deleting history entry', 'error');
    }
}

/**
 * Clear all query history
 */
async function clearAllHistory() {
    if (!confirm('Are you sure you want to delete ALL query history? This cannot be undone.')) return;

    try {
        const response = await fetch('/api/history', { method: 'DELETE' });

        if (response.ok) {
            showNotification('Query history cleared successfully!', 'success');
            loadQueryHistory();
        }
    } catch (error) {
        console.error('Error clearing history:', error);
        showNotification('Error clearing query history', 'error');
    }
}

/**
 * Export query history in specified format
 * @param {string} format - Format of export (json, markdown, csv)
 */
async function exportHistory(format) {
    try {
        const response = await fetch(`/api/history/export/${format}`);

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `query_history.${format === 'markdown' ? 'md' : format}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showNotification(`History exported as ${format}`, 'success');
        }
    } catch (error) {
        console.error('Error exporting history:', error);
        showNotification('Error exporting history', 'error');
    }
}

/**
 * Clear all performance metrics
 */
async function clearPerformanceMetrics() {
    if (!confirm('Are you sure you want to clear all performance metrics?')) return;

    try {
        const response = await fetch('/api/performance/clear', { method: 'DELETE' });

        if (response.ok) {
            showNotification('Performance metrics cleared', 'success');
            loadPerformanceStats();
            loadLatencyDistribution();
        }
    } catch (error) {
        console.error('Error clearing metrics:', error);
        showNotification('Error clearing performance metrics', 'error');
    }
}
