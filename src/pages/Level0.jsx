import React, { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ChevronDown, Code2, Trophy, Lightbulb, PlayCircle } from 'lucide-react';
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

const Level0 = () => {
	const [expandedCycle, setExpandedCycle] = useState(1);

	const level0Data = {
		cycle1: {
			title: 'Cycle 1: C++ Fundamentals & Operators',
			topics: ['Variables', 'Data Types', 'Operators', 'Input/Output', 'Conditional Statements'],
			resources: [
				{ title: 'C++ Programming Intro - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/cpp-programming-intro/' },
				{ title: 'Basic Input and Output in C++', url: 'https://www.geeksforgeeks.org/basic-input-output-c/' },
				{ title: 'C++ Bangla Tutorials 7 : keyword, variable & data type (part-1)', url: 'https://www.youtube.com/watch?v=TmsuuRwg9Hc&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=7&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 8 : keyword, variable & data type (part-2)', url: 'https://www.youtube.com/watch?v=QLhpDDon7vA&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=8&ab_channel=AnisulIslam' },
				{ title: 'Operators in C++', url: 'https://www.geeksforgeeks.org/operators-in-cpp/' },
				{ title: 'Precedence & Associativity of All Operators | Funny & Easiest Way to Remember', url: 'https://www.youtube.com/watch?v=-H8NNi-Kox0' },
				{ title: 'C++ Bangla Tutorials 22 : if statement', url: 'https://www.youtube.com/watch?v=YGLGpYucXn4&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=22&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 23 : if else-if statement', url: 'https://www.youtube.com/watch?v=bUl8zAxMzUE&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=23&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 24 : if else-if else statement', url: 'https://www.youtube.com/watch?v=70LSj7k-TdU&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=24&t=7s&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 31 : nested if', url: 'https://www.youtube.com/watch?v=MWc1VL3k7pI&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=32&ab_channel=AnisulIslam' },
				{ title: 'switch statement', url: 'https://www.youtube.com/watch?v=Yasp3_cydQs&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=34&ab_channel=AnisulIslam' }
			],
			contest: 'https://vjudge.net/contest/805665'
		},
		cycle2: {
			title: 'Cycle 2: Loops and Arrays',
			topics: ['For Loop', 'While Loop', 'Do-While', '1D Arrays', '2D Arrays'],
			resources: [
				{ title: 'C++ Bangla Tutorials 35 : for loop', url: 'https://www.youtube.com/watch?v=GyYHZzGuYUc&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=35&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 36 : while Loop', url: 'https://www.youtube.com/watch?v=dFmR1EEwMPM&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=36&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 37 : do while loop', url: 'https://www.youtube.com/watch?v=cxf7b0-udfM&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=37&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 38 : while vs do while', url: 'https://www.youtube.com/watch?v=mbMW3pdMPdA&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=38&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 39 : break and continue keyword', url: 'https://www.youtube.com/watch?v=7qcuZAvtt0k&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=39&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 40 : Multiplication table', url: 'https://www.youtube.com/watch?v=EwHbqUOQN0s&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=40&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 41 : series', url: 'https://www.youtube.com/watch?v=KQpncOdiQzo&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=41&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 48 : Types of array', url: 'https://www.youtube.com/watch?v=ai1Ap0fkyk0&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=48&ab_channel=AnisulIslam' },
				{ title: 'One Dimensional Arrays in C++', url: 'https://www.geeksforgeeks.org/cpp/one-dimensional-arrays-in-cpp/' },
				{ title: 'C++ Bangla Tutorials 48 : Introduction to 2D Array', url: 'https://www.youtube.com/watch?v=iXU0U2roem4&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=48&ab_channel=AnisulIslam' },
				{ title: 'C++ Bangla Tutorials 49 : Getting input for 2D Array', url: 'https://www.youtube.com/watch?v=U8GvEO3tl64&list=PLgH5QX0i9K3q0ZKeXtF--CZ0PdH1sSbYL&index=49&ab_channel=AnisulIslam' }
			],
			contest: 'https://vjudge.net/contest/805666'
		},
		unlimited: 'https://vjudge.net/contest/808639'
	};

	const tips = [
		'Master one topic at a time before moving to the next',
		'Practice the contest problems daily - consistency is key',
		'Watch all the resource videos for deep understanding',
		'Do not skip topics - they build on each other',
		'Use the unlimited contest to reinforce your learning'
	];

	return (
		<PageShell accent="emerald">
			<div className="container animate-fade-in level-page">
				<div className="editorial-hero">
					<span className="eyebrow"><Code2 size={14} /> Foundation Track</span>
					<h1>
						Level <span className="font-serif-accent text-gradient">0</span>
					</h1>
					<p>
						Build core C++ fundamentals from scratch with guided resources, cycle-wise topics, and beginner contest practice.
					</p>
				</div>

				<div className="level-stack">
					<CycleSection cycle={1} data={level0Data.cycle1} expandedCycle={expandedCycle} setExpandedCycle={setExpandedCycle} />
					<CycleSection cycle={2} data={level0Data.cycle2} expandedCycle={expandedCycle} setExpandedCycle={setExpandedCycle} />

					<SpotlightCard className="level-unlimited-card">
						<div className="level-unlimited-info">
							<span className="eyebrow"><Trophy size={14} /> Full Practice</span>
							<h3>Unlimited Contest</h3>
							<p>After completing both cycles, start the unlimited contest for full practice.</p>
						</div>
						<a href={level0Data.unlimited} target="_blank" rel="noopener noreferrer" className="btn-primary">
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

export default Level0;
