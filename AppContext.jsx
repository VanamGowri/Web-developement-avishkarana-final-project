import { createContext, useContext, useState } from "react";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  const [members, setMembers] = useState([
    { id: 1, username: "alice",   password: "pass", email: "alice@email.com",   subscription: null, assignedTrainer: null },
    { id: 2, username: "charlie", password: "pass", email: "charlie@email.com", subscription: null, assignedTrainer: null },
    { id: 3, username: "david",   password: "pass", email: "david@email.com",   subscription: null, assignedTrainer: null },
    { id: 4, username: "sara",    password: "pass", email: "sara@email.com",    subscription: null, assignedTrainer: null },
  ]);
  const [trainers, setTrainers] = useState([
    { id: 1, username: "bob",    password: "pass", email: "bob@email.com",    specialty: "Strength & Conditioning", bio: "10 years experience in strength training.", experience: 10, available: true, photo: "💪" },
    { id: 2, username: "carol",  password: "pass", email: "carol@email.com",  specialty: "Yoga & Flexibility",      bio: "Certified yoga instructor.",             experience: 6,  available: true, photo: "🧘" },
    { id: 3, username: "john",   password: "pass", email: "john@email.com",   specialty: "Cardio & Endurance",      bio: "Marathon runner and cardio expert.",      experience: 8,  available: true, photo: "🏃" },
    { id: 4, username: "priya",  password: "pass", email: "priya@email.com",  specialty: "Weight Loss",             bio: "Specialist in weight management.",        experience: 5,  available: true, photo: "⚡" },
    { id: 5, username: "ravi",   password: "pass", email: "ravi@email.com",   specialty: "Bodybuilding",            bio: "Professional bodybuilder and coach.",     experience: 12, available: true, photo: "🥊" },
  ]);
  const [admins] = useState([
    { id: 1, username: "admin", password: "admin123", email: "admin@gymflow.com" }
  ]);
  const [subscriptionPlans] = useState([
    { id: 1, name: "Basic",    price: 29, duration: 1, features: ["Gym Access", "Locker Room"] },
    { id: 2, name: "Standard", price: 59, duration: 3, features: ["Gym Access", "Locker Room", "Group Classes", "Nutrition Guide"] },
    { id: 3, name: "Premium",  price: 99, duration: 6, features: ["Gym Access", "Locker Room", "Group Classes", "Nutrition Guide", "Personal Trainer", "Spa Access"] }
  ]);
  const [assignments, setAssignments] = useState([]);

  // ── Auth ────────────────────────────────────────────────────────────────
  const login = (username, password, role) => {
    const list = role === "MEMBER" ? members : role === "TRAINER" ? trainers : admins;
    const user = list.find(u => u.username === username && u.password === password);
    if (user) { setCurrentUser({ ...user, role }); return { success: true }; }
    return { success: false, error: "Invalid username or password." };
  };

  const register = (data, role) => {
    if (role === "MEMBER") {
      setMembers(prev => [...prev, {
        id: prev.length + 1, username: data.username, password: data.password,
        email: data.email || "", subscription: null, assignedTrainer: null
      }]);
    } else if (role === "TRAINER") {
      setTrainers(prev => [...prev, {
        id: prev.length + 1, username: data.username, password: data.password,
        email: data.email || "", specialty: "", bio: "", experience: 0, available: true, photo: "🏋️"
      }]);
    }
    return { success: true };
  };

  const logout = () => setCurrentUser(null);

  // ── Member ──────────────────────────────────────────────────────────────
  const subscribePlan = (memberId, planId) => {
    setMembers(prev => prev.map(m => m.id === memberId ? { ...m, subscription: planId } : m));
    if (currentUser?.id === memberId) setCurrentUser(prev => ({ ...prev, subscription: planId }));
  };

  // ── Admin ───────────────────────────────────────────────────────────────
  const assignTrainer = (memberId, trainerId) => {
    setAssignments(prev => [
      ...prev.filter(a => a.memberId !== memberId),
      { memberId, trainerId, date: new Date().toLocaleDateString() }
    ]);
    setMembers(prev => prev.map(m => m.id === memberId ? { ...m, assignedTrainer: trainerId } : m));
  };

  // ── Trainer ─────────────────────────────────────────────────────────────
  const updateTrainerProfile = (trainerId, data) => {
    setTrainers(prev => prev.map(t => t.id === trainerId ? { ...t, ...data } : t));
    if (currentUser?.id === trainerId) setCurrentUser(prev => ({ ...prev, ...data }));
  };

  // ── Getters ─────────────────────────────────────────────────────────────
  const getMember             = (id)        => members.find(m => m.id === parseInt(id));
  const getTrainer            = (id)        => trainers.find(t => t.id === parseInt(id));
  const getPlan               = (id)        => subscriptionPlans.find(p => p.id === parseInt(id));
  const getMemberAssignment   = (memberId)  => assignments.find(a => a.memberId === parseInt(memberId));
  const getTrainerAssignments = (trainerId) => assignments.filter(a => a.trainerId === parseInt(trainerId));

  return (
    <AppContext.Provider value={{
      currentUser, login, logout, register,
      members, trainers, admins, subscriptionPlans, assignments,
      subscribePlan, assignTrainer, updateTrainerProfile,
      getMember, getTrainer, getPlan,
      getMemberAssignment, getTrainerAssignments,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);