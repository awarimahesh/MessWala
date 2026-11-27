import { useCallback, useEffect, useState } from "react";
import {
    fetchPlans,
    fetchMySubscriptions,
    subscribeToPlan,
    pauseSubscription,
    resumeSubscription,
    fetchMenu,
    fetchMySkips,
    skipMeal,
} from "../api/customerApi";
import "./CustomerDashboard.css";

// Local date (yyyy-MM-dd). toISOString() use mat karna, wo UTC deta hai
// aur India me raat/subah ko date galat aa sakti hai.
function toLocalDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function getTomorrow() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toLocalDateString(d);
}

function errorMessage(err) {
    return (
        err.response?.data?.message || "Something went wrong. Please try again."
    );
}

export default function CustomerDashboard() {
    const tomorrow = getTomorrow();

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [plans, setPlans] = useState([]);
    const [subscription, setSubscription] = useState(null);
    const [menu, setMenu] = useState([]);
    const [skips, setSkips] = useState([]);
    const [message, setMessage] = useState(null); // { type: "success" | "error", text }

    const loadAll = useCallback(async () => {
        try {
            const [subs, menuList, skipList] = await Promise.all([
                fetchMySubscriptions(),
                fetchMenu(tomorrow),
                fetchMySkips(),
            ]);
            const current = subs.find((s) => s.status !== "ENDED") || null;
            setSubscription(current);
            setMenu(menuList);
            setSkips(skipList);
            if (!current) {
                setPlans(await fetchPlans());
            }
        } catch (err) {
            setMessage({ type: "error", text: errorMessage(err) });
        } finally {
            setLoading(false);
        }
    }, [tomorrow]);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    async function runAction(action, successText) {
        setBusy(true);
        setMessage(null);
        try {
            await action();
            setMessage({ type: "success", text: successText });
            await loadAll();
        } catch (err) {
            setMessage({ type: "error", text: errorMessage(err) });
        } finally {
            setBusy(false);
        }
    }

    const handleSubscribe = (planId) =>
        runAction(() => subscribeToPlan(planId), "Subscribed successfully!");

    const handleSkip = (mealType) =>
        runAction(
            () => skipMeal(tomorrow, mealType),
            `Tomorrow's ${mealType.toLowerCase()} skipped.`
        );

    const handlePauseResume = () =>
        subscription.status === "PAUSED"
            ? runAction(resumeSubscription, "Subscription resumed.")
            : runAction(pauseSubscription, "Subscription paused.");

    const isSkipped = (mealType) =>
        skips.some((s) => s.date === tomorrow && s.mealType === mealType);

    const menuFor = (mealType) =>
        menu.find((m) => m.mealType === mealType || m.mealType === "BOTH");

    if (loading) {
        return <div className="cd-page">Loading...</div>;
    }

    const meals =
        subscription && subscription.mealType === "BOTH"
            ? ["LUNCH", "DINNER"]
            : subscription
                ? [subscription.mealType]
                : [];

    const sortedSkips = [...skips].sort((a, b) => b.date.localeCompare(a.date));

    return (
        <div className="cd-page">
            <h1>My Dashboard</h1>

            {message && (
                <div className={`cd-message cd-${message.type}`}>{message.text}</div>
            )}

            {/* ---------- No subscription: show plans ---------- */}
            {!subscription && (
                <section className="cd-card">
                    <h2>Choose a plan</h2>
                    {plans.length === 0 && <p>No plans available right now.</p>}
                    <div className="cd-grid">
                        {plans.map((p) => (
                            <div key={p.id} className="cd-plan">
                                <h3>{p.name}</h3>
                                <p>{p.mealType}</p>
                                <p className="cd-price">₹{p.pricePerMonth} / month</p>
                                <button disabled={busy} onClick={() => handleSubscribe(p.id)}>
                                    Subscribe
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ---------- Has subscription ---------- */}
            {subscription && (
                <>
                    <section className="cd-card">
                        <h2>My plan</h2>
                        <p>
                            <strong>{subscription.planName}</strong> ({subscription.mealType})
                        </p>
                        <p>₹{subscription.pricePerMonth} / month</p>
                        <p>
                            Status:{" "}
                            <span className={`cd-badge cd-${subscription.status}`}>
                {subscription.status}
              </span>
                        </p>
                        <p>Started on: {subscription.startDate}</p>
                        <button disabled={busy} onClick={handlePauseResume}>
                            {subscription.status === "PAUSED" ? "Resume plan" : "Pause plan"}
                        </button>
                    </section>

                    <section className="cd-card">
                        <h2>Tomorrow ({tomorrow})</h2>
                        {subscription.status === "PAUSED" && (
                            <p className="cd-note">
                                Your plan is paused. Resume it to skip or receive meals.
                            </p>
                        )}
                        {meals.map((meal) => {
                            const m = menuFor(meal);
                            const skipped = isSkipped(meal);
                            return (
                                <div key={meal} className="cd-meal">
                                    <div>
                                        <h3>{meal}</h3>
                                        <p>{m ? m.items : "Menu not posted yet."}</p>
                                    </div>
                                    <button
                                        className="cd-skip"
                                        disabled={
                                            busy || skipped || subscription.status === "PAUSED"
                                        }
                                        onClick={() => handleSkip(meal)}
                                    >
                                        {skipped ? "Skipped" : "Skip"}
                                    </button>
                                </div>
                            );
                        })}
                    </section>

                    <section className="cd-card">
                        <h2>My skipped meals</h2>
                        {sortedSkips.length === 0 && <p>No skipped meals yet.</p>}
                        <ul>
                            {sortedSkips.map((s) => (
                                <li key={s.id}>
                                    {s.date} - {s.mealType}
                                </li>
                            ))}
                        </ul>
                    </section>
                </>
            )}
        </div>
    );
}