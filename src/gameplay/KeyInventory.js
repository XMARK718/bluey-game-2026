export class KeyInventory {
  constructor(options = {}) {
    this.statusEl = options.statusEl || null;
    this.keyDefinitions = new Map();
    this.collectedKeyIds = new Set();

    this.refreshUi();
  }

  registerKeyDefinition(definition) {
    const normalized = {
      id: definition.id,
      label: definition.label,
      shortLabel: definition.shortLabel || definition.label,
    };

    this.keyDefinitions.set(normalized.id, normalized);
    this.refreshUi();
  }

  collectKey(keyId) {
    if (!this.keyDefinitions.has(keyId)) {
      return false;
    }

    if (this.collectedKeyIds.has(keyId)) {
      return false;
    }

    this.collectedKeyIds.add(keyId);
    this.refreshUi();
    return true;
  }

  hasKey(keyId) {
    return this.collectedKeyIds.has(keyId);
  }

  hasKeys(keyIds) {
    return keyIds.every((keyId) => this.hasKey(keyId));
  }

  getMissingKeys(keyIds) {
    return keyIds.filter((keyId) => !this.hasKey(keyId));
  }

  getMissingLabels(keyIds) {
    return this.getMissingKeys(keyIds).map((keyId) => {
      const def = this.keyDefinitions.get(keyId);
      return def ? def.label : keyId;
    });
  }

  getCollectedLabels() {
    return Array.from(this.collectedKeyIds).map((keyId) => {
      const def = this.keyDefinitions.get(keyId);
      return def ? def.shortLabel : keyId;
    });
  }

  getStatusText() {
    const labels = this.getCollectedLabels();

    if (labels.length === 0) {
      return "Keys: none";
    }

    return `Keys: ${labels.join(", ")}`;
  }

  refreshUi() {
    if (this.statusEl) {
      this.statusEl.textContent = this.getStatusText();
    }
  }
}