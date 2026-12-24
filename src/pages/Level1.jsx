import React, { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ChevronDown, Zap, Trophy, Lightbulb, PlayCircle } from 'lucide-react';
import { PageShell, SpotlightCard } from '../components/DesignUI';

const CycleSection = ({ cycle, data, expandedCycle, setExpandedCycle }) => {
	const open = expandedCycle === cycle;
	return (
		<div className={`level-cycle glass-panel ${open ? 'is-open' : ''}`}>
			<button
				type="button"
				className="level-cycle-trigger"
				onClick={() => setExpandedCycle(open ? null : cycle)}
				aria-expanded={open}
			>
				<span className="level-cycle-left">
					<span className="level-cycle-num">0{cycle}</span>
					<span>{data.title}</span>
				</span>
				<ChevronDown size={22} className="level-cycle-chevron" />
			</button>

			<AnimatePresence initial={false}>
				{open && (
					<motion.div
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: 'auto' }}
						exit={{ opacity: 0, height: 0 }}
						transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
						style={{ overflow: 'hidden' }}
					>
						<div className="level-cycle-body">
							<div className="level-block">
								<h3>Topics to Learn</h3>
								<div className="level-topic-pills">
									{data.topics.map((topic, idx) => (
										<span key={idx} className="level-topic-chip">{topic}</span>
									))}
								</div>
							</div>

							<div className="level-block">
								<h3>Resources</h3>
								<div className="level-resource-list">
									{data.resources.map((resource, idx) => (
										<a
											key={idx}
											href={resource.url}
											target="_blank"
											rel="noopener noreferrer"
											className="level-resource-row"
										>
											<span className="level-resource-idx">{String(idx + 1).padStart(2, '0')}</span>
											<PlayCircle size={17} className="level-resource-icon" />
											<span className="level-resource-title">{resource.title}</span>
											<ExternalLink size={15} className="level-resource-ext" />
										</a>
									))}
								</div>
							</div>

							<div className="level-contest-box">
								<h3>Contest</h3>
								<a href={data.contest} target="_blank" rel="noopener noreferrer" className="btn-primary">
									Join Contest <ExternalLink size={16} />
								</a>
							</div>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

const Level1 = () => {
	const [expandedCycle, setExpandedCycle] = useState(1);

	const level1Data = {
		cycle1: {
			title: 'Cycle 1: Prefix Sum, Two Pointer, & STL Techniques',
			topics: ['Prefix Sum', 'Two Pointer', 'Sliding Window', 'Difference Array', 'STL'],
			resources: [
				{ title: 'Prefix Sum in 4 minutes | LeetCode Pattern', url: 'https://www.youtube.com/watch?v=yuws7YK0Yng&ab_channel=AlgoMasterIO' },
				{ title: 'Prefix Sums and Difference Array: 20 minutes of EVERYTHING you need to know', url: 'https://www.youtube.com/watch?v=DSQyjutKbfk&ab_channel=CompetitiveProgrammingwithShayan' },
				{ title: 'Difference Array Technique | Tutorial | Range Updates | Competitive Programming Tricks Part 1', url: 'https://www.youtube.com/watch?v=96RG7EBF8LI&ab_channel=TLEEliminators-byPriyansh' },
				{ title: 'Two Pointers Technique - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/dsa/two-pointers-technique/' },
				{ title: 'Two Pointers Playlist - Striver', url: 'https://www.youtube.com/playlist?list=PLgUwDviBIf0q7vrFA_HEWcqRqMpCXzYAL' },
				{ title: 'Two Pointers Method', url: 'https://codeforces.com/edu/course/2/lesson/9' },
				{ title: '[L1]Class - 1 ( Almost Everything about STL Vector )[Bangla]', url: 'https://www.youtube.com/watch?v=W1McvE4a910&list=PLoa_roVVsxA0D1Kv_T7rbGHtSdYIUo4f5&index=1' },
				{ title: '[L1]Class - 8 ( Almost everything about STL Set ) [Bangla]', url: 'https://www.youtube.com/watch?v=cH_w5xNGEco&list=PLoa_roVVsxA0D1Kv_T7rbGHtSdYIUo4f5&index=8' },
				{ title: '[L1]Class - 10 ( STL Multiset and practice problem ) [Bangla]', url: 'https://www.youtube.com/watch?v=7nSN1SM4fRs&list=PLoa_roVVsxA0D1Kv_T7rbGHtSdYIUo4f5&index=10' },
				{ title: '[L1]Class - 6 (Almost everything about STL Map with practice problems : Part-1)[Bangla]', url: 'https://www.youtube.com/watch?v=-YdMpcEfojY&list=PLoa_roVVsxA0D1Kv_T7rbGHtSdYIUo4f5&index=6' }
			],
			contest: 'https://vjudge.net/contest/805659'
		},
		cycle2: {
			title: 'Cycle 2: Number Theory & Divisors',
			topics: ['Prime Numbers', 'Sieve of Eratosthenes', 'Divisors', 'GCD/LCM', 'Prime Factorization'],
			resources: [
				{ title: 'L6. Sieve of Eratosthenes | Maths Playlist', url: 'https://www.youtube.com/watch?v=g5Fuxn_AvSk&ab_channel=takeUforward' },
				{ title: 'L8. Smallest Prime Factor (SPF) | Prime Factorisation | Query Based Problem | Maths Playlist', url: 'https://www.youtube.com/watch?v=glKWkmKFlMw&ab_channel=takeUforward' },
				{ title: 'Print all Divisors of a Given Number - TakeUforward', url: 'https://takeuforward.org/data-structure/print-all-divisors-of-a-given-number/' },
				{ title: 'All Divisors of a Number - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/problems/all-divisors-of-a-number/' },
				{ title: 'CSES 1082: Sum of Divisors - USACO Guide', url: 'https://usaco.guide/problems/cses-1082-sum-of-divisors/solution' },
				{ title: 'L2. Print all Divisors of a Number | Maths Playlist', url: 'https://www.youtube.com/watch?v=Ae_Ag_saG9s&t=21s&ab_channel=takeUforward' },
				{ title: 'GCD and LCM using Euclid\'s Algorithm With Applications | CP Course | EP 53', url: 'https://www.youtube.com/watch?v=utZcJ0leZ_g&ab_channel=Luv' },
				{ title: 'Prime Factorization Problems - CodeChef', url: 'https://www.codechef.com/learn/course/number-theory/LINTDSA03/problems/PRIMFACT08A' }
			],
			contest: 'https://vjudge.net/contest/805661'
		},
		unlimited: 'https://vjudge.net/contest/805663'
	};

	const tips = [
		'Master one topic at a time before moving to the next',
		'Practice the contest problems daily - consistency is key',
		'Watch all the resource videos for deep understanding',
		'Do not skip topics - they build on each other',
		'Use the unlimited contest to reinforce your learning'
	];

	return (
		<PageShell accent="amber">
			<div className="container animate-fade-in level-page">
				<div className="editorial-hero">
					<span className="eyebrow"><Zap size={14} /> Problem-Solving Track</span>
					<h1>
						Level <span className="font-serif-accent text-gradient">1</span>
					</h1>
					<p>
						Develop contest-ready skills with core problem-solving techniques, STL practice, and number theory resources.
					</p>
				</div>

				<div className="level-stack">
					<CycleSection cycle={1} data={level1Data.cycle1} expandedCycle={expandedCycle} setExpandedCycle={setExpandedCycle} />
					<CycleSection cycle={2} data={level1Data.cycle2} expandedCycle={expandedCycle} setExpandedCycle={setExpandedCycle} />

					<SpotlightCard className="level-unlimited-card">
						<div className="level-unlimited-info">
							<span className="eyebrow"><Trophy size={14} /> Full Practice</span>
							<h3>Unlimited Contest</h3>
							<p>After completing both cycles, start the unlimited contest for full practice.</p>
						</div>
						<a href={level1Data.unlimited} target="_blank" rel="noopener noreferrer" className="btn-primary">
							Start Unlimited Practice <ExternalLink size={16} />
						</a>
					</SpotlightCard>

					<div className="glass-panel level-tips-card">
						<h3><Lightbulb size={18} /> Tips for Success</h3>
						<ul className="level-tips-list">
							{tips.map((tip, idx) => (
								<li key={idx}>
									<span>0{idx + 1}</span>
									<p>{tip}</p>
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>

			<style>{`
				.level-page { padding-top: 3.5rem; padding-bottom: 6rem; }
				.level-stack { max-width: 980px; margin: 0 auto; display: grid; gap: 1.35rem; }
				.level-cycle { padding: 0; border-radius: 24px; overflow: hidden; }
				.level-cycle.is-open { border-color: rgba(var(--accent-rgb), 0.42); }
				.level-cycle-trigger {
					width: 100%;
					padding: 1.5rem 1.75rem;
					background: transparent;
					border: 0;
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 1rem;
					cursor: pointer;
					color: var(--text-primary);
					font-family: var(--font-display);
					font-size: clamp(1.1rem, 2.5vw, 1.35rem);
					font-weight: 700;
					text-align: left;
				}
				.level-cycle-left { display: flex; align-items: center; gap: 1rem; }
				.level-cycle-num {
					display: grid;
					place-items: center;
					width: 42px;
					height: 42px;
					border-radius: 12px;
					font-family: var(--font-mono);
					font-size: 0.86rem;
					font-weight: 700;
					color: var(--accent-primary);
					background: rgba(var(--accent-rgb), 0.12);
					border: 1px solid rgba(var(--accent-rgb), 0.3);
					flex-shrink: 0;
				}
				.level-cycle-chevron { color: var(--text-muted); transition: transform 0.28s ease; flex-shrink: 0; }
				.level-cycle.is-open .level-cycle-chevron { transform: rotate(180deg); color: var(--accent-primary); }
				.level-cycle-body { padding: 0.25rem 1.75rem 1.75rem; border-top: 1px solid var(--glass-border); }
				.level-block { margin-top: 1.5rem; }
				.level-block h3 {
					font-family: var(--font-mono);
					font-size: 0.78rem;
					text-transform: uppercase;
					letter-spacing: 0.12em;
					color: var(--accent-primary);
					margin-bottom: 0.85rem;
				}
				.level-topic-pills { display: flex; flex-wrap: wrap; gap: 0.6rem; }
				.level-topic-chip {
					padding: 0.5rem 0.95rem;
					border-radius: 999px;
					background: rgba(var(--accent-rgb), 0.1);
					border: 1px solid rgba(var(--accent-rgb), 0.28);
					color: var(--text-primary);
					font-size: 0.9rem;
					font-weight: 500;
				}
				.level-resource-list { display: grid; gap: 0.55rem; }
				.level-resource-row {
					display: grid;
					grid-template-columns: 32px 20px 1fr 18px;
					align-items: center;
					gap: 0.7rem;
					padding: 0.85rem 1rem;
					border-radius: 14px;
					background: var(--surface-subtle);
					border: 1px solid var(--glass-border);
					color: var(--text-primary);
					font-size: 0.94rem;
					transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
				}
				.level-resource-row:hover {
					transform: translateX(4px);
					border-color: rgba(var(--accent-rgb), 0.45);
					background: rgba(var(--accent-rgb), 0.08);
				}
				.level-resource-idx { font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted); }
				.level-resource-icon { color: var(--accent-primary); }
				.level-resource-title { line-height: 1.45; }
				.level-resource-ext { color: var(--text-muted); }
				.level-contest-box {
					margin-top: 1.65rem;
					padding: 1.35rem 1.5rem;
					border-radius: 18px;
					background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.12), rgba(var(--accent-2-rgb), 0.08));
					border: 1px solid rgba(var(--accent-rgb), 0.3);
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 1rem;
					flex-wrap: wrap;
				}
				.level-contest-box h3 { margin: 0; font-size: 1.15rem; color: var(--text-primary); }
				.level-unlimited-card {
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 1.5rem;
					flex-wrap: wrap;
					border-radius: 24px;
					background:
						radial-gradient(ellipse 70% 90% at 95% 50%, rgba(var(--accent-rgb), 0.14), transparent 60%),
						var(--surface-card);
				}
				.level-unlimited-info h3 { font-size: 1.5rem; margin-bottom: 0.35rem; }
				.level-unlimited-info p { color: var(--text-secondary); margin: 0; max-width: 520px; }
				.level-tips-card { border-radius: 24px; }
				.level-tips-card h3 {
					display: inline-flex;
					align-items: center;
					gap: 0.55rem;
					color: var(--accent-primary);
					font-size: 1.15rem;
					margin-bottom: 1.15rem;
				}
				.level-tips-list { display: grid; gap: 0.65rem; }
				.level-tips-list li {
					display: flex;
					align-items: center;
					gap: 0.9rem;
					padding: 0.72rem 1rem;
					border-radius: 12px;
					background: var(--surface-subtle);
					border: 1px solid var(--glass-border);
					color: var(--text-secondary);
				}
				.level-tips-list span { font-family: var(--font-mono); font-size: 0.76rem; font-weight: 700; color: var(--accent-primary); }
				.level-tips-list p { margin: 0; }
				@media (max-width: 640px) {
					.level-cycle-trigger { padding: 1.2rem; }
					.level-cycle-body { padding: 0.25rem 1.1rem 1.3rem; }
					.level-resource-row { grid-template-columns: 20px 1fr 16px; }
					.level-resource-idx { display: none; }
				}
			`}</style>
		</PageShell>
	);
};

export default Level1;
