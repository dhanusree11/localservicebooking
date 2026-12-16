import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  MessageSquare,
  Send,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import type {
  ConciergeAutoFill,
  ConciergeResponse,
  VisualDiagnosisResult,
} from '../types';
import { Button, SeverityBadge, useToast } from './ui/DesignSystem';

interface ChatItem {
  role: 'user' | 'assistant';
  text: string;
  response?: ConciergeResponse;
}

interface AIConciergeDrawerProps {
  open: boolean;
  initialTab: 'chat' | 'diagnose';
  initialPrompt?: string;
  area: string;
  onClose: () => void;
  onAutoFillBooking: (autoFill: ConciergeAutoFill, diagnosisSummary?: string) => void;
}

export function AIConciergeDrawer({
  open,
  initialTab,
  initialPrompt,
  area,
  onClose,
  onAutoFillBooking,
}: AIConciergeDrawerProps) {
  const { pushToast } = useToast();
  const [activeTab, setActiveTab] = useState<'chat' | 'diagnose'>(initialTab);

  // Chat state
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      role: 'assistant',
      text: 'Tell me what needs fixing at home—for example, "My kitchen sink is leaking and my AC isn’t cooling"—and I’ll match verified pros and prepare your booking.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Visual Diagnosis state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [diagNote, setDiagNote] = useState('');
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<VisualDiagnosisResult | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (open && initialPrompt && initialPrompt.trim()) {
      setActiveTab('chat');
      sendChatMessage(initialPrompt.trim());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialPrompt]);

  if (!open) return null;

  async function sendChatMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || chatLoading) return;

    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await api.chatConcierge({
        message: trimmed,
        history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        area,
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, response: res },
      ]);
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Concierge unavailable',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setChatLoading(false);
    }
  }

  function handleFileSelected(file: File) {
    if (!file.type.startsWith('image/')) {
      pushToast({ tone: 'error', title: 'Please choose a valid image file.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
      setMimeType(file.type);
      setDiagnosis(null);
    };
    reader.readAsDataURL(file);
  }

  async function runSamplePhotoDiagnosis(imagePath: string, sampleNote: string) {
    setDiagNote(sampleNote);
    setPreviewUrl(imagePath);
    setDiagnosis(null);
    setDiagLoading(true);
    try {
      const imgRes = await fetch(imagePath);
      const blob = await imgRes.blob();
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(blob);
      });
      setImageBase64(base64);
      setMimeType(blob.type || 'image/jpeg');
      const res = await api.diagnoseImage({
        imageBase64: base64,
        mimeType: blob.type || 'image/jpeg',
        note: sampleNote,
      });
      setDiagnosis(res.diagnosis);
      pushToast({
        tone: 'success',
        title: 'AI Diagnosis ready',
        description: `${res.diagnosis.detectedIssue}`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Could not analyze photo',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setDiagLoading(false);
    }
  }

  async function handleRunDiagnosis() {
    if (!imageBase64) return;
    setDiagLoading(true);
    try {
      const res = await api.diagnoseImage({
        imageBase64,
        mimeType,
        note: diagNote,
      });
      setDiagnosis(res.diagnosis);
      pushToast({
        tone: 'success',
        title: 'Visual diagnosis complete',
        description: `Recommended: ${res.diagnosis.recommendedCategoryName}`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Diagnosis failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setDiagLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Homewell AI Assistant"
      className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex justify-end"
    >
      <div className="w-full max-w-lg bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Homewell AI Dispatch
              </h2>
              <p className="text-xs text-slate-500">
                Smart intake, visual diagnosis & instant booking fill
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI drawer"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-slate-200 bg-slate-50">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Booking Concierge</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('diagnose')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'diagnose'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Visual Issue Diagnosis</span>
            </button>
          </div>
        </div>

        {activeTab === 'chat' ? (
          <>
            {/* Conversation Stream */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 text-slate-800 border border-slate-200/80'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Follow-up Clarifying Questions */}
                  {msg.response?.followUpQuestions &&
                    msg.response.followUpQuestions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                        {msg.response.followUpQuestions.map((q, qIdx) => (
                          <button
                            key={qIdx}
                            type="button"
                            onClick={() => sendChatMessage(q)}
                            className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-teal-700 hover:text-teal-800 transition-colors cursor-pointer"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}

                  {/* One-Click Auto-Fill Booking Action Card */}
                  {msg.response?.autoFillBooking && (
                    <div className="mt-3 w-full rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-teal-900">
                          Ready to Book · {msg.response.autoFillBooking.categoryName}
                        </span>
                        <span className="text-[11px] font-medium text-teal-800">
                          {msg.response.autoFillBooking.urgency} Priority
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 space-y-1">
                        <p>
                          <span className="font-medium text-slate-900">Task:</span>{' '}
                          {msg.response.autoFillBooking.serviceTitle}
                        </p>
                        {msg.response.autoFillBooking.recommendedProviderName && (
                          <p>
                            <span className="font-medium text-slate-900">Best Match:</span>{' '}
                            {msg.response.autoFillBooking.recommendedProviderName} (
                            {msg.response.autoFillBooking.area})
                          </p>
                        )}
                        <p className="font-mono text-[11px] text-slate-600 tabular-nums">
                          Window: {msg.response.autoFillBooking.preferredDate} ·{' '}
                          {msg.response.autoFillBooking.preferredTimeSlot}
                        </p>
                      </div>
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          onAutoFillBooking(msg.response!.autoFillBooking!);
                          onClose();
                        }}
                      >
                        <span>Auto-Fill Booking</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}

              {chatLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-teal-700 animate-ping" />
                  <span>Analyzing service availability and matching pros...</span>
                </div>
              )}
            </div>

            {/* Quick Example Prompts + Input */}
            <div className="p-4 border-t border-slate-200 bg-white space-y-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  'My kitchen sink is leaking under the trap',
                  'Breaker keeps tripping in kitchen',
                  'AC blowing warm air in Downtown',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => sendChatMessage(sample)}
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChatMessage(chatInput);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Describe your home issue..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-teal-700"
                />
                <Button type="submit" variant="primary" size="md" loading={chatLoading}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          /* Visual Issue Diagnosis Tab */
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFileSelected(f);
              }}
              className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center bg-slate-50/60"
            >
              {previewUrl ? (
                <div className="space-y-3">
                  <img
                    src={previewUrl}
                    alt="Uploaded household issue preview"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-52 object-cover rounded-xl border border-slate-200"
                  />
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Change Photo
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={diagLoading}
                      onClick={handleRunDiagnosis}
                    >
                      Analyze Photo
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center mx-auto">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Drag & drop a photo of your issue
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Leaking pipes, tripped electrical panels, AC units, or surface damage
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Select Image File
                  </Button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileSelected(f);
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Optional Context Note
              </label>
              <input
                type="text"
                value={diagNote}
                onChange={(e) => setDiagNote(e.target.value)}
                placeholder="e.g., Slow drip when running dishwasher..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>

            {/* Instant Sample Photos for Testing */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                Or test with a sample diagnostic photo:
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    runSamplePhotoDiagnosis(
                      '/src/assets/images/service_plumbing_kitchen_1797445174032.jpg',
                      'Kitchen sink brass fitting leak'
                    )
                  }
                  className="p-2 text-left rounded-lg border border-slate-200 hover:border-teal-700 bg-white text-[11px] font-medium text-slate-700 cursor-pointer"
                >
                  Kitchen Sink
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runSamplePhotoDiagnosis(
                      '/src/assets/images/service_electrical_panel_1797445177403.jpg',
                      'Breaker panel tripping on kitchen circuit'
                    )
                  }
                  className="p-2 text-left rounded-lg border border-slate-200 hover:border-teal-700 bg-white text-[11px] font-medium text-slate-700 cursor-pointer"
                >
                  Breaker Panel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runSamplePhotoDiagnosis(
                      '/src/assets/images/service_hvac_repair_1797445173977.jpg',
                      'Split AC unit not cooling well'
                    )
                  }
                  className="p-2 text-left rounded-lg border border-slate-200 hover:border-teal-700 bg-white text-[11px] font-medium text-slate-700 cursor-pointer"
                >
                  Split AC Unit
                </button>
              </div>
            </div>

            {/* Structured Diagnosis Output Card */}
            {diagnosis && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-medium text-slate-500">Detected Issue</span>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {diagnosis.detectedIssue}
                    </h3>
                  </div>
                  <SeverityBadge severity={diagnosis.severity} />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{diagnosis.summary}</p>

                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200/70 text-xs tabular-nums">
                  <div>
                    <span className="text-slate-500 block">Est. Repair Time</span>
                    <span className="font-semibold text-slate-900">{diagnosis.estimatedTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Est. Price Range</span>
                    <span className="font-mono font-semibold text-slate-900">
                      ${diagnosis.estimatedPriceRange[0]}–${diagnosis.estimatedPriceRange[1]}
                    </span>
                  </div>
                </div>

                {diagnosis.safetyPrecautions.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-800">Safety Precautions</p>
                    {diagnosis.safetyPrecautions.map((tip, i) => (
                      <p key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </p>
                    ))}
                  </div>
                )}

                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    onAutoFillBooking(
                      {
                        categorySlug: diagnosis.recommendedCategorySlug,
                        categoryName: diagnosis.recommendedCategoryName,
                        serviceTitle: diagnosis.recommendedTask,
                        urgency:
                          diagnosis.severity === 'Emergency'
                            ? 'Emergency'
                            : diagnosis.severity === 'High'
                            ? 'Priority'
                            : 'Standard',
                        area: area === 'all' ? 'Downtown' : area,
                        preferredDate: '2026-12-17',
                        preferredTimeSlot: '08:00 AM - 10:00 AM',
                        notes: `${diagnosis.detectedIssue}. ${diagNote}`.trim(),
                      },
                      `${diagnosis.detectedIssue} (${diagnosis.severity})`
                    );
                    onClose();
                  }}
                >
                  <span>Book {diagnosis.recommendedCategoryName}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
