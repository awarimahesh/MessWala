import api from "./axios";

export const fetchPlans = () => api.get("/api/plans").then((r) => r.data);

export const fetchMySubscriptions = () =>
    api.get("/api/subscriptions/my").then((r) => r.data);

export const subscribeToPlan = (planId) =>
    api.post("/api/subscriptions", { planId }).then((r) => r.data);

export const pauseSubscription = () =>
    api.put("/api/subscriptions/pause").then((r) => r.data);

export const resumeSubscription = () =>
    api.put("/api/subscriptions/resume").then((r) => r.data);

export const fetchMenu = (date) =>
    api.get("/api/menu", { params: { date } }).then((r) => r.data);

export const fetchMySkips = () => api.get("/api/skips/my").then((r) => r.data);

export const skipMeal = (date, mealType) =>
    api.post("/api/skips", { date, mealType }).then((r) => r.data);