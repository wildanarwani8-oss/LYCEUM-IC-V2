/**
 * AINUN Local Design Bridge status contract.
 *
 * This module deliberately does not probe localhost, launch desktop software,
 * execute commands, or access user files. A real companion bridge must be
 * installed and explicitly paired before any local integration is enabled.
 */
export type LocalDesignBridgeState =
  | 'not_implemented'
  | 'disconnected'
  | 'connected';

export interface LocalDesignBridgeStatus {
  state: LocalDesignBridgeState;
  available: boolean;
  paired: boolean;
  executionEnabled: false;
  freeFirst: true;
  supportedFileWorkflows: string[];
  safety: {
    loopbackOnly: true;
    explicitPairingRequired: true;
    perTaskApprovalRequired: true;
    originalFilesReadOnlyByDefault: true;
    arbitraryCommandExecution: false;
    automaticPortScanning: false;
  };
  message: string;
}

export function getLocalDesignBridgeStatus(): LocalDesignBridgeStatus {
  return {
    state: 'not_implemented',
    available: false,
    paired: false,
    executionEnabled: false,
    freeFirst: true,
    supportedFileWorkflows: ['PSD', 'CDR', 'AI', 'PNG', 'JPG', 'WEBP', 'PDF'],
    safety: {
      loopbackOnly: true,
      explicitPairingRequired: true,
      perTaskApprovalRequired: true,
      originalFilesReadOnlyByDefault: true,
      arbitraryCommandExecution: false,
      automaticPortScanning: false,
    },
    message:
      'Local companion is not installed or paired. Design engines remain catalogue-only; no desktop application or local file has been accessed.',
  };
}
