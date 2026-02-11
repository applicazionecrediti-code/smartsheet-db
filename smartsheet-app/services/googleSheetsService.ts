
import { DatabaseRecord } from "../types";

/**
 * ATTENZIONE: Qui NON devi incollare l'URL del foglio Excel (es. docs.google.com/spreadsheets/...)
 * Devi incollare l'URL che ottieni dopo aver distribuito lo Script (finisce con /exec).
 */
const GOOGLE_SCRIPT_URL = 'INSERISCI_QUI_IL_TUO_URL_DI_APPS_SCRIPT_FINALE';

export const sheetsAPI = {
  async fetchAll(): Promise<DatabaseRecord[]> {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('INSERISCI_QUI')) {
      return [];
    }
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL);
      if (!response.ok) return [];
      return await response.json();
    } catch (error) {
      console.error("Errore fetch:", error);
      return [];
    }
  },

  async addRecord(record: DatabaseRecord): Promise<boolean> {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('INSERISCI_QUI')) return false;
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'add', record }),
      });
      return true;
    } catch (error) {
      return false;
    }
  },

  async deleteRecord(id: string): Promise<boolean> {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('INSERISCI_QUI')) return false;
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'delete', id }),
      });
      return true;
    } catch (error) {
      return false;
    }
  }
};
