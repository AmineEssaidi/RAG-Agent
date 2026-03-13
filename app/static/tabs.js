/* ==========================================
   TABS NAVIGATION SYSTEM
   ========================================== */

/**
 * Initialize tab switching functionality
 */
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Set first tab as active on load
    if (tabButtons.length > 0) {
        tabButtons[0].classList.add('active');
        tabContents[0].classList.add('active');
    }

    // Attach click handlers to all tab buttons
    tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            switchTab(tabId, tabButtons, tabContents);
        });
    });
}

/**
 * Switch to specified tab
 * @param {string} tabId - ID of the tab to switch to
 * @param {NodeList} tabButtons - All tab button elements
 * @param {NodeList} tabContents - All tab content elements
 */
function switchTab(tabId, tabButtons, tabContents) {
    // Deactivate all tabs
    tabButtons.forEach((btn) => btn.classList.remove('active'));
    tabContents.forEach((content) => content.classList.remove('active'));

    // Activate selected tab
    const activeBtn = document.querySelector(`[data-tab="${tabId}"]`);
    const activeContent = document.getElementById(tabId);

    if (activeBtn && activeContent) {
        activeBtn.classList.add('active');
        activeContent.classList.add('active');

        // Trigger tab-specific initialization if needed
        onTabSwitch(tabId);
    }
}

/**
 * Handle tab-specific initialization when switching
 * @param {string} tabId - ID of the newly active tab
 */
function onTabSwitch(tabId) {
    switch (tabId) {
        case 'kb-tab':
            loadKBStats();
            loadIndexedSources();
            break;
        case 'history-tab':
            loadQueryHistory();
            break;
        case 'performance-tab':
            loadPerformanceStats();
            loadLatencyDistribution();
            break;
        case 'settings-tab':
            loadSystemConfig();
            break;
        // RAG Query and Compare don't need special loading
    }
}

/**
 * Load and display Knowledge Base statistics
 */
async function loadKBStats() {
    try {
        const statsContainer = document.getElementById('kbStatsGrid');
        if (!statsContainer) return;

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

/**
 * Search within indexed documents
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
 * Initialize all tabs on page load
 */
document.addEventListener('DOMContentLoaded', initTabs);
