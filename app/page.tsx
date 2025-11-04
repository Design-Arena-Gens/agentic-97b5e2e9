"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PhoneCall, Play, RefreshCw, Settings2, Sparkles, SmartphoneNfc } from "lucide-react";
import { cn } from "../lib/utils";
import {
  type AgentConfig,
  type AgentEvent,
  type BookingScenario,
  type CallOutcome,
  type RestaurantProfile,
  simulateCall
} from "../lib/agent";

const defaultScenario: BookingScenario = {
  customerName: "Lena Rivera",
  customerContact: "+1 415 555 0184",
  partySize: 4,
  reservationDate: new Date().toISOString().slice(0, 10),
  reservationTime: "19:30",
  durationMinutes: 120,
  flexibilityMinutes: 30,
  specialOccasion: "a birthday milestone",
  notes: "Prefers a booth and pescatarian-friendly menu"
};

const defaultRestaurant: RestaurantProfile = {
  name: "Azure Ember",
  phoneNumber: "+1 415 555 2071",
  location: "Marina District, San Francisco",
  opensAt: "17:00",
  closesAt: "23:00",
  maxPartySize: 6,
  managerName: "Noah",
  cuisine: "Modern Mediterranean"
};

const defaultConfig: AgentConfig = {
  tone: "friendly",
  escalateViaSms: true,
  sendConfirmationEmail: true
};

type Timeout = ReturnType<typeof setTimeout>;

export default function HomePage() {
  const [scenario, setScenario] = useState<BookingScenario>(defaultScenario);
  const [restaurant, setRestaurant] = useState<RestaurantProfile>(defaultRestaurant);
  const [config, setConfig] = useState<AgentConfig>(defaultConfig);
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [outcome, setOutcome] = useState<CallOutcome | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const timers = useRef<Timeout[]>([]);

  const stageColors: Record<AgentEvent["stage"], string> = useMemo(
    () => ({
      connection: "bg-indigo-500/10 text-indigo-200 border border-indigo-500/30",
      discovery: "bg-emerald-500/10 text-emerald-200 border border-emerald-500/30",
      negotiation: "bg-amber-500/10 text-amber-200 border border-amber-500/30",
      confirmation: "bg-sky-500/10 text-sky-200 border border-sky-500/30",
      wrap: "bg-slate-500/10 text-slate-200 border border-slate-500/30",
      fallback: "bg-rose-500/10 text-rose-200 border border-rose-500/30"
    }),
    []
  );

  const actorStyles: Record<AgentEvent["actor"], string> = useMemo(
    () => ({
      agent: "bg-indigo-600/90 text-white",
      restaurant: "bg-slate-800/70 text-slate-100",
      system: "bg-slate-900/60 text-slate-300 text-xs uppercase tracking-wide"
    }),
    []
  );

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleSimulate = useCallback(() => {
    clearTimers();
    setEvents([]);
    setOutcome(null);
    setIsRunning(true);

    const result = simulateCall(scenario, restaurant, config);

    let cumulative = 300;
    result.events.forEach((event, index) => {
      cumulative += event.pause;
      const timer = setTimeout(() => {
        setEvents((prev) => [...prev, event]);
        if (index === result.events.length - 1) {
          setTimeout(() => {
            setOutcome(result.outcome);
            setIsRunning(false);
          }, 350);
        }
      }, cumulative);
      timers.current.push(timer);
    });
  }, [clearTimers, config, restaurant, scenario]);

  const handleReset = useCallback(() => {
    clearTimers();
    setScenario(defaultScenario);
    setRestaurant(defaultRestaurant);
    setConfig(defaultConfig);
    setEvents([]);
    setOutcome(null);
    setIsRunning(false);
  }, [clearTimers]);

  const activeStage = events.at(-1)?.stage;

  return (
    <main className="px-6 py-12 text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-indigo-300">
            <SmartphoneNfc className="h-5 w-5" />
            <p className="text-sm uppercase tracking-[0.2em]">Agentic Caller Framework</p>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Table Booking Call Orchestrator
              </h1>
              <p className="max-w-2xl text-base text-slate-300">
                Deploy an autonomous concierge that handles restaurant coordination, negotiates availability, and delivers next-step playbooks the moment the call wraps.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500/70 hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4" /> Reset
              </button>
              <button
                type="button"
                onClick={handleSimulate}
                disabled={isRunning}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full bg-indigo-500 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition",
                  isRunning && "cursor-not-allowed opacity-60"
                )}
              >
                <Play className="h-4 w-4" />
                Launch Call
              </button>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[380px,1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800/70 bg-slate-900/70 p-6 backdrop-blur">
              <div className="mb-6 flex items-center gap-2 text-indigo-200">
                <Sparkles className="h-5 w-5" />
                <h2 className="text-sm font-semibold uppercase tracking-[0.3em]">Guest Brief</h2>
              </div>

              <div className="grid gap-4">
                <label className="grid gap-1 text-sm">
                  <span className="text-slate-300">Guest name</span>
                  <input
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={scenario.customerName}
                    onChange={(event) =>
                      setScenario((prev) => ({ ...prev, customerName: event.target.value }))
                    }
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="text-slate-300">Contact channel</span>
                  <input
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={scenario.customerContact}
                    onChange={(event) =>
                      setScenario((prev) => ({ ...prev, customerContact: event.target.value }))
                    }
                  />
                </label>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <label className="grid gap-1">
                    <span className="text-slate-300">Party size</span>
                    <input
                      type="number"
                      min={1}
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={scenario.partySize}
                      onChange={(event) =>
                        setScenario((prev) => ({ ...prev, partySize: Number(event.target.value) }))
                      }
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-slate-300">Duration (min)</span>
                    <input
                      type="number"
                      min={30}
                      step={15}
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={scenario.durationMinutes}
                      onChange={(event) =>
                        setScenario((prev) => ({
                          ...prev,
                          durationMinutes: Number(event.target.value)
                        }))
                      }
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <label className="grid gap-1">
                    <span className="text-slate-300">Date</span>
                    <input
                      type="date"
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={scenario.reservationDate}
                      onChange={(event) =>
                        setScenario((prev) => ({ ...prev, reservationDate: event.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-slate-300">Time</span>
                    <input
                      type="time"
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={scenario.reservationTime}
                      onChange={(event) =>
                        setScenario((prev) => ({ ...prev, reservationTime: event.target.value }))
                      }
                    />
                  </label>
                </div>
                <label className="grid gap-1 text-sm">
                  <span className="text-slate-300">Flexibility window (± minutes)</span>
                  <input
                    type="number"
                    min={0}
                    step={15}
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={scenario.flexibilityMinutes}
                    onChange={(event) =>
                      setScenario((prev) => ({
                        ...prev,
                        flexibilityMinutes: Number(event.target.value)
                      }))
                    }
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="text-slate-300">Occasion (optional)</span>
                  <input
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={scenario.specialOccasion ?? ""}
                    onChange={(event) =>
                      setScenario((prev) => ({ ...prev, specialOccasion: event.target.value }))
                    }
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="text-slate-300">Extra notes</span>
                  <textarea
                    rows={3}
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={scenario.notes ?? ""}
                    onChange={(event) =>
                      setScenario((prev) => ({ ...prev, notes: event.target.value }))
                    }
                  />
                </label>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800/70 bg-slate-900/70 p-6 backdrop-blur">
              <div className="mb-6 flex items-center gap-2 text-indigo-200">
                <PhoneCall className="h-5 w-5" />
                <h2 className="text-sm font-semibold uppercase tracking-[0.3em]">Restaurant Profile</h2>
              </div>
              <div className="grid gap-4 text-sm">
                <label className="grid gap-1">
                  <span className="text-slate-300">Name</span>
                  <input
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={restaurant.name}
                    onChange={(event) =>
                      setRestaurant((prev) => ({ ...prev, name: event.target.value }))
                    }
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-slate-300">Phone</span>
                  <input
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={restaurant.phoneNumber}
                    onChange={(event) =>
                      setRestaurant((prev) => ({ ...prev, phoneNumber: event.target.value }))
                    }
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-slate-300">Location</span>
                  <input
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={restaurant.location}
                    onChange={(event) =>
                      setRestaurant((prev) => ({ ...prev, location: event.target.value }))
                    }
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1">
                    <span className="text-slate-300">Opens</span>
                    <input
                      type="time"
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={restaurant.opensAt}
                      onChange={(event) =>
                        setRestaurant((prev) => ({ ...prev, opensAt: event.target.value }))
                      }
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-slate-300">Closes</span>
                    <input
                      type="time"
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={restaurant.closesAt}
                      onChange={(event) =>
                        setRestaurant((prev) => ({ ...prev, closesAt: event.target.value }))
                      }
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1">
                    <span className="text-slate-300">Max party size</span>
                    <input
                      type="number"
                      min={1}
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={restaurant.maxPartySize ?? ""}
                      onChange={(event) =>
                        setRestaurant((prev) => ({
                          ...prev,
                          maxPartySize: event.target.value ? Number(event.target.value) : undefined
                        }))
                      }
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-slate-300">Point of contact</span>
                    <input
                      className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                      value={restaurant.managerName ?? ""}
                      onChange={(event) =>
                        setRestaurant((prev) => ({
                          ...prev,
                          managerName: event.target.value || undefined
                        }))
                      }
                    />
                  </label>
                </div>
                <label className="grid gap-1">
                  <span className="text-slate-300">Cuisine</span>
                  <input
                    className="rounded-lg border border-slate-700/60 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500"
                    value={restaurant.cuisine ?? ""}
                    onChange={(event) =>
                      setRestaurant((prev) => ({
                        ...prev,
                        cuisine: event.target.value || undefined
                      }))
                    }
                  />
                </label>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800/70 bg-slate-900/70 p-6 backdrop-blur">
              <div className="mb-6 flex items-center gap-2 text-indigo-200">
                <Settings2 className="h-5 w-5" />
                <h2 className="text-sm font-semibold uppercase tracking-[0.3em]">Agent Controls</h2>
              </div>
              <div className="grid gap-4 text-sm">
                <label className="grid gap-2">
                  <span className="text-slate-300">Voice tone</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(["friendly", "professional", "concise"] as AgentConfig["tone"][]).map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, tone }))}
                        className={cn(
                          "rounded-lg border border-slate-700/60 bg-slate-950/40 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition",
                          config.tone === tone && "border-indigo-500 bg-indigo-500/20 text-indigo-100"
                        )}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/70 bg-slate-950/40 px-4 py-3 text-xs uppercase tracking-[0.2em] text-slate-300">
                  <span>SMS escalation</span>
                  <input
                    type="checkbox"
                    checked={config.escalateViaSms}
                    onChange={(event) =>
                      setConfig((prev) => ({ ...prev, escalateViaSms: event.target.checked }))
                    }
                    className="h-4 w-4 accent-indigo-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/70 bg-slate-950/40 px-4 py-3 text-xs uppercase tracking-[0.2em] text-slate-300">
                  <span>Email confirmation</span>
                  <input
                    type="checkbox"
                    checked={config.sendConfirmationEmail}
                    onChange={(event) =>
                      setConfig((prev) => ({
                        ...prev,
                        sendConfirmationEmail: event.target.checked
                      }))
                    }
                    className="h-4 w-4 accent-indigo-500"
                  />
                </label>

                <p className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-3 text-[11px] uppercase tracking-[0.3em] text-indigo-200">
                  Stage focus: {activeStage ? activeStage : "awaiting run"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-indigo-500/40 bg-slate-950/60 p-6 shadow-2xl shadow-indigo-900/40 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-200">
                  Live Call Timeline
                </h2>
                <span className={cn(
                  "rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.3em]",
                  isRunning ? "bg-emerald-500/20 text-emerald-200" : "bg-slate-700/40 text-slate-300"
                )}>
                  {isRunning ? "Running" : events.length ? "Ready" : "Idle"}
                </span>
              </div>

              <ol className="relative space-y-3">
                {events.length === 0 && (
                  <li className="rounded-2xl border border-dashed border-slate-800/80 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
                    Call output will stream here once the agent launches.
                  </li>
                )}
                {events.map((event) => (
                  <li key={event.id} className="flex gap-3">
                    <div className="flex w-24 flex-col items-end gap-2 pt-1 text-[10px] uppercase tracking-[0.3em] text-slate-400">
                      <span>{event.actor}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-1 text-[9px] font-semibold uppercase",
                          stageColors[event.stage]
                        )}
                      >
                        {event.stage}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className={cn("w-full rounded-2xl px-4 py-3 text-sm", actorStyles[event.actor])}>
                        <p className="leading-relaxed">{event.content}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-3xl border border-slate-800/70 bg-slate-900/70 p-6 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-200">
                  Post-Call Playbook
                </h2>
                {outcome && (
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.3em]",
                      outcome.status === "confirmed" && "bg-emerald-500/20 text-emerald-200",
                      outcome.status === "waitlisted" && "bg-amber-500/20 text-amber-200",
                      outcome.status === "unavailable" && "bg-rose-500/20 text-rose-200",
                      outcome.status === "no-answer" && "bg-slate-500/20 text-slate-200"
                    )}
                  >
                    {outcome.status}
                  </span>
                )}
              </div>

              {outcome ? (
                <div className="space-y-4 text-sm text-slate-200">
                  <p className="text-base font-medium text-white">{outcome.summary}</p>
                  <ul className="space-y-2 text-sm text-slate-300">
                    {outcome.nextSteps.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-xl border border-slate-800/60 bg-slate-950/40 px-3 py-2"
                      >
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-indigo-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-800/80 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
                  Once the agent wraps the call, an actionable summary appears here.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
