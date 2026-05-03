
export interface PerformanceRecord {
  id: string; // The English text or category ID
  type: 'vocab' | 'shadowing' | 'tutor';
  score: number;
  timestamp: number;
  category?: string;
  metadata?: {
    grammarIssues?: string[];
    tenseIssues?: string[];
    feedback?: string;
  };
}

export interface UserProgress {
  records: PerformanceRecord[];
  streaks: number;
  lastActive: number;
}

const STORAGE_KEY = 'british_english_progress';

export const savePerformance = (record: Omit<PerformanceRecord, 'timestamp'>) => {
  const data: UserProgress = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"records": [], "streaks": 0, "lastActive": 0}');
  
  const newRecord: PerformanceRecord = {
    ...record,
    timestamp: Date.now()
  };

  data.records.push(newRecord);
  
  // Update streaks
  const today = new Date().toDateString();
  const lastActiveDate = new Date(data.lastActive).toDateString();
  
  if (lastActiveDate !== today) {
    if (new Date(data.lastActive + 86400000).toDateString() === today) {
      data.streaks += 1;
    } else {
      data.streaks = 1;
    }
    data.lastActive = Date.now();
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const getProgress = (): UserProgress => {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"records": [], "streaks": 0, "lastActive": 0}');
};

export const getRecommendations = (categories: any[]) => {
  const progress = getProgress();
  const records = progress.records;

  if (records.length === 0) return null;

  // Calculate average scores per category
  const categoryStats: Record<string, { total: number, count: number }> = {};
  
  records.forEach(r => {
    if (r.category) {
      if (!categoryStats[r.category]) categoryStats[r.category] = { total: 0, count: 0 };
      categoryStats[r.category].total += r.score;
      categoryStats[r.category].count += 1;
    }
  });

  const averages = Object.entries(categoryStats).map(([id, stats]) => ({
    id,
    avg: stats.total / stats.count
  }));

  // Sort by lowest average to find weak areas
  const weakAreas = averages.sort((a, b) => a.avg - b.avg);
  
  if (weakAreas.length === 0) return null;

  const topWeakCategory = weakAreas[0];
  const categoryData = categories.find(c => c.id === topWeakCategory.id);

  // Check for grammar/tense patterns from tutoring
  const tutorRecords = records.filter(r => r.type === 'tutor' && r.metadata);
  const totalGrammar = tutorRecords.filter(r => (r.metadata?.grammarIssues?.length || 0) > 0).length;
  const totalTense = tutorRecords.filter(r => (r.metadata?.tenseIssues?.length || 0) > 0).length;

  let specialRecommendation = null;
  if (totalGrammar > 2 || totalTense > 2) {
    specialRecommendation = {
      type: 'grammar_focus',
      message: totalGrammar > totalTense ? '我们在对话中发现了一些语法问题，建议多练习以下表达。' : '我们在对话中发现了一些时态问题，建议多练习以下表达。',
      category: totalGrammar > totalTense ? '语法强化' : '时态强化'
    };
  }

  if (!categoryData) return specialRecommendation ? { ...specialRecommendation, items: [] } : null;

  // Recommend items from the weak category that haven't been practiced much or had low scores
  const recommendations = categoryData.items
    .map((item: any) => {
      const itemRecords = records.filter(r => r.id === item.english);
      const avgScore = itemRecords.length > 0 
        ? itemRecords.reduce((acc, curr) => acc + curr.score, 0) / itemRecords.length 
        : -1;
      return { ...item, avgScore, categoryId: topWeakCategory.id };
    })
    .sort((a: any, b: any) => a.avgScore - b.avgScore)
    .slice(0, 3);

  return {
    category: specialRecommendation ? `${specialRecommendation.category} (${categoryData.name})` : categoryData.name,
    categoryId: categoryData.id,
    items: recommendations,
    message: specialRecommendation?.message
  };
};
