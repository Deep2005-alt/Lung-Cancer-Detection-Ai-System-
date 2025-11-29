
import { User, PatientRecord, AnalysisResult } from '../types';

// Simulating a SQL Database using LocalStorage for persistence in this demo environment
const USERS_TABLE = 'lung_cancer_app_users';
const RECORDS_TABLE = 'lung_cancer_app_records';

export const dbService = {
  // --- AUTHENTICATION (Simulated SQL: SELECT * FROM users WHERE email = ? ...) ---
  
  signup: async (name: string, email: string, password: string): Promise<User> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const users = JSON.parse(localStorage.getItem(USERS_TABLE) || '[]');
    
    if (users.find((u: any) => u.email === email)) {
      throw new Error("User already exists");
    }

    const newUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password, // In a real app, hash this!
      role: 'doctor'
    };

    users.push(newUser);
    localStorage.setItem(USERS_TABLE, JSON.stringify(users));
    
    const { password: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword as User;
  },

  login: async (email: string, password: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const users = JSON.parse(localStorage.getItem(USERS_TABLE) || '[]');
    const user = users.find((u: any) => u.email === email && u.password === password);

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  },

  // --- RECORDS (Simulated SQL: INSERT INTO records ... / SELECT * FROM records ...) ---

  saveRecord: async (patientName: string, doctorName: string, image: string, result: AnalysisResult): Promise<PatientRecord> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const records = JSON.parse(localStorage.getItem(RECORDS_TABLE) || '[]');
    
    const newRecord: PatientRecord = {
      id: crypto.randomUUID(),
      patientName: patientName || "Anonymous Patient",
      doctorName,
      date: new Date().toISOString(),
      riskLevel: result.riskLevel,
      confidence: result.confidence,
      description: result.description,
      imageData: image // In production, store URL, not base64
    };

    records.unshift(newRecord); // Add to beginning
    localStorage.setItem(RECORDS_TABLE, JSON.stringify(records));
    
    return newRecord;
  },

  getAllRecords: async (): Promise<PatientRecord[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const records = JSON.parse(localStorage.getItem(RECORDS_TABLE) || '[]');
    return records;
  }
};
