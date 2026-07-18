'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  FileCheck,
  Star,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Lock,
  Target,
  Lightbulb,
} from 'lucide-react';
import { useUser } from '../context/UserContext';

const ROADMAP_NODES = [
  { id: 1, label: 'Induction & Asset Allocation', sub: 'Completed Day 2', status: 'complete' },
  { id: 2, label: 'Generic Evaluation (FA1)', sub: 'Passed (94%)', status: 'complete' },
  { id: 3, label: 'Stream Specialization', sub: 'In Progress — Week 3', status: 'active' },
  { id: 4, label: 'Advanced Capstone', sub: 'Locked', status: 'locked' },
  { id: 5, label: 'Graduation & BG Mapping', sub: 'Goal', status: 'locked' },
];

export default function RoadmapPage() {
  const { activeUser } = useUser();

  // Risk Simulator state
  const [simScores, setSimScores] = useState({
    module3: 90,
    capstone: 85,
    showcase: 88,
  });

  if (!activeUser) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const currentAggregate = activeUser.aggregateScore;
  const isAtRisk = currentAggregate < 65;
  const aboveSafetyLine = currentAggregate - 65;

  // Calculate projected aggregate from sim scores
  const projectedAggregate = (
    (currentAggregate * 0.4) +
    (simScores.module3 * 0.25) +
    (simScores.capstone * 0.20) +
    (simScores.showcase * 0.15)
  );
  const projectedAtRisk = projectedAggregate < 65;

  return (
    <div className="p-6 max-w-[1200px] space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">My Trek</h2>
        <span className="badge badge-primary">Lvl {Math.floor(activeUser.karmaXp / 20)} Candidate</span>
      </div>

      {/* ⚠️ Risk Warning Banner — only for users below 65% */}
      {isAtRisk && (
        <div className="bg-error-light border border-error/20 rounded-xl p-5 animate-slide-up">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-error/10 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-error" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-error">
                ⚠️ Aggregate Below Safety Line
              </h3>
              <p className="text-sm text-error/80 mt-1">
                Your current aggregate of <span className="font-bold">{currentAggregate}%</span> is below the mandatory{' '}
                <span className="font-bold">65% threshold</span>. This triggers an automatic extension review.
                Schedule an urgent peer review session with a Frontrunner to get back on track.
              </p>
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-error text-white rounded-lg text-sm font-semibold hover:bg-error/90 transition-colors"
              >
                Book Emergency Session <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Top Performance Cards */}
      <div className="grid grid-cols-3 gap-5">
        {/* Current Aggregate */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Current Aggregate</p>
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-text-primary">{currentAggregate}</span>
            <span className="text-lg font-semibold text-accent">%</span>
            <span className="text-xs text-text-muted ml-1">Avg</span>
          </div>
          {/* Progress bar */}
          <div className="mt-3 h-2 bg-surface rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isAtRisk ? 'bg-error' : 'bg-primary'
              }`}
              style={{ width: `${currentAggregate}%` }}
            />
          </div>
          <p className={`text-xs mt-2 font-medium ${isAtRisk ? 'text-error' : 'text-success'}`}>
            {isAtRisk
              ? `${Math.abs(aboveSafetyLine).toFixed(1)}% below the 65% safety line`
              : `${aboveSafetyLine.toFixed(1)}% above the mandatory 65% aggregate safety line`}
          </p>
        </div>

        {/* Assignments */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Assignments</p>
            <FileCheck className="w-4 h-4 text-primary" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-text-primary">{activeUser.assignmentsCompleted}</span>
            <span className="text-lg text-text-muted">/</span>
            <span className="text-lg font-semibold text-accent">{activeUser.totalAssignments}</span>
            <span className="text-xs text-text-muted ml-2">Completed</span>
          </div>
          {/* Progress bar */}
          <div className="mt-3 h-2 bg-surface rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-700"
              style={{
                width: `${(activeUser.assignmentsCompleted / activeUser.totalAssignments) * 100}%`,
              }}
            />
          </div>
          <p className="text-xs mt-2 text-text-muted">
            {activeUser.totalAssignments - activeUser.assignmentsCompleted} remaining in specialization phase
          </p>
        </div>

        {/* Status */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Current Status</p>
            <Star className="w-4 h-4 text-accent" />
          </div>
          <h3 className="text-xl font-bold text-text-primary">
            {activeUser.isFrontrunner ? 'Frontrunner Candidate' : 'Active Trainee'}
          </h3>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Active Stream
            </span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">Next Level</span>
            <span className="text-xs font-bold text-primary">
              {activeUser.isFrontrunner ? 'Legacy Leader' : 'Frontrunner Candidate'}
            </span>
          </div>
        </div>
      </div>

      {/* Projected Roadmap Timeline */}
      <div className="card">
        <h3 className="text-lg font-bold text-text-primary mb-8">Projected Roadmap</h3>
        <div className="relative px-8">
          {/* Horizontal line */}
          <div className="absolute top-5 left-[60px] right-[60px] h-[3px] bg-border rounded-full" />
          <div
            className="absolute top-5 left-[60px] h-[3px] bg-primary rounded-full transition-all duration-700"
            style={{ width: '42%' }}
          />

          <div className="flex justify-between relative">
            {ROADMAP_NODES.map((node) => (
              <div key={node.id} className="flex flex-col items-center w-[140px]">
                {/* Node circle */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${
                    node.status === 'complete'
                      ? 'bg-success text-white'
                      : node.status === 'active'
                      ? 'bg-primary text-white animate-pulse-blue'
                      : 'bg-white border-2 border-border text-text-muted'
                  }`}
                >
                  {node.status === 'complete' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : node.status === 'active' ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : node.id === 5 ? (
                    <Target className="w-5 h-5" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>

                {/* Label */}
                <p
                  className={`text-xs font-semibold mt-3 text-center leading-tight ${
                    node.status === 'active' ? 'text-primary' : node.status === 'complete' ? 'text-text-primary' : 'text-text-muted'
                  }`}
                >
                  {node.label}
                </p>

                {/* Sublabel */}
                <p
                  className={`text-[10px] font-semibold mt-1 text-center uppercase tracking-wider ${
                    node.status === 'complete'
                      ? 'text-success'
                      : node.status === 'active'
                      ? 'text-primary'
                      : 'text-text-muted'
                  }`}
                >
                  {node.sub}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Risk Simulator + AI Trek Coach */}
      <div className="grid grid-cols-5 gap-5">
        {/* Risk Simulator — 3 cols */}
        <div className="col-span-3 card">
          <h3 className="text-lg font-bold text-text-primary mb-1">Risk Simulator</h3>
          <p className="text-sm text-text-muted mb-5">
            Input your hypothetical scores for upcoming assessments to project your final aggregate and identify potential risks.
          </p>

          <div className="grid grid-cols-2 gap-6">
            {/* Score Inputs */}
            <div className="space-y-4">
              <ScoreInput
                label="Module 3 Evaluation (%)"
                value={simScores.module3}
                onChange={(v) => setSimScores((s) => ({ ...s, module3: v }))}
              />
              <ScoreInput
                label="Capstone Project (%)"
                value={simScores.capstone}
                onChange={(v) => setSimScores((s) => ({ ...s, capstone: v }))}
              />
              <ScoreInput
                label="Final Showcase (%)"
                value={simScores.showcase}
                onChange={(v) => setSimScores((s) => ({ ...s, showcase: v }))}
              />
            </div>

            {/* Projected Result */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-border p-6">
              <p className="text-[10px] font-semibold tracking-wider text-text-muted uppercase mb-2">
                Projected Aggregate
              </p>
              <p className={`text-5xl font-bold ${projectedAtRisk ? 'text-error' : 'text-text-primary'}`}>
                {projectedAggregate.toFixed(1)}%
              </p>
              <div className="flex items-center gap-2 mt-3">
                {projectedAtRisk ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-error" />
                    <span className="text-xs font-semibold text-error">High Risk Profile</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-success" />
                    <span className="text-xs font-semibold text-success">Low Risk Profile</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Risk Warning */}
          {projectedAtRisk && (
            <div className="mt-4 p-3 bg-warning-light rounded-lg border border-warning/20 animate-fade-in">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0" />
                <p className="text-xs text-warning font-semibold">
                  ⚠️ Simulated Aggregate drops below 65% threshold.{' '}
                  <Link href="/booking" className="underline text-primary hover:text-primary-dark">
                    Click here to schedule an urgent peer review session with a Frontrunner.
                  </Link>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* AI Trek Coach — 2 cols */}
        <div className="col-span-2 bg-primary text-white rounded-xl p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5" />
            <h3 className="text-lg font-bold">AI Trek Coach</h3>
          </div>
          <p className="text-sm leading-relaxed opacity-90 flex-1">
            {activeUser.isFrontrunner ? (
              <>
                Based on your Generic Eval score ({activeUser.aggregateScore}%), you have high proficiency in
                Logical Reasoning. To maintain your Frontrunner status, aim for at least 78% in the
                Specialization phase.
              </>
            ) : isAtRisk ? (
              <>
                Your current aggregate of {activeUser.aggregateScore}% puts you at risk. Focus on the Coding Lab
                component (40% weight) — it&apos;s your highest-leverage area. Book a debug session with a
                Frontrunner who scored 90+ on the same module.
              </>
            ) : (
              <>
                You&apos;re tracking well at {activeUser.aggregateScore}%. To reach Frontrunner candidacy, push
                your coding lab score above 85% and complete all remaining assignments. Consider joining
                the evening study group in GEC-2 Lab.
              </>
            )}
          </p>
          <div className="space-y-2 mt-5">
            <button className="w-full py-2.5 bg-white text-primary rounded-lg text-sm font-semibold hover:bg-white/90 transition-colors">
              Explore Career Paths
            </button>
            <button className="w-full py-2.5 bg-white/15 text-white rounded-lg text-sm font-semibold hover:bg-white/25 transition-colors border border-white/20">
              Download Syllabus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-text-muted mb-1.5">{label}</label>
      <input
        type="number"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
        className="w-full px-3 py-2.5 rounded-lg border border-border bg-white text-text-primary text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
      />
    </div>
  );
}
