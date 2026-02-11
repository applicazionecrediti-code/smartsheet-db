
import { DatabaseRecord } from "../types";

/**
 * IMPORTANTE: Sostituisci l'URL qui sotto con quello ottenuto distribuendo il tuo Google Apps Script.
 */
const GOOGLE_SCRIPT_URL = 'https://docs.google.com/spreadsheets/d/1UHTyDXpC5LTvYp5Cy5XSdRkAGGlCXUwfg0tR2nNXGS0/edit?usp=sharing';

export const sheetsAPI = {
  async fetchAll(): Promise<DatabaseRecord[]> {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('INSERISCI_IL_TUO_URL')) return [];
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL);
      if (!response.ok) return [];
      return await response.json();
    } catch {
      return [];
    }
  },

  async addRecord(record: DatabaseRecord): Promise<boolean> {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('INSERISCI_IL_TUO_URL')) return false;
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'add', record }),
      });
      return true;
    } catch {
      return false;
    }
  },

  async deleteRecord(id: string): Promise<boolean> {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('INSERISCI_IL_TUO_URL')) return false;
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'delete', id }),
      });
      return true;
    } catch {
      return false;
    }
  }
};
