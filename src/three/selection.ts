// Single source of truth for selection and visibility, keyed by node name.
// Both the 3D canvas and the structure list read from this state.

export interface ViewState {
  selected: string | null;
  hidden: ReadonlySet<string>;
  isolated: ReadonlySet<string> | null;
}

export type ViewAction =
  | { type: 'select'; name: string | null }
  | { type: 'toggleHidden'; name: string }
  | { type: 'isolate'; names: string[] }
  | { type: 'showAll' };

export const initialView: ViewState = { selected: null, hidden: new Set(), isolated: null };

export function isVisible(state: ViewState, name: string): boolean {
  return !state.hidden.has(name) && (state.isolated === null || state.isolated.has(name));
}

export function viewReducer(state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case 'select':
      return { ...state, selected: action.name };
    case 'toggleHidden': {
      const hidden = new Set(state.hidden);
      if (hidden.has(action.name)) hidden.delete(action.name);
      else hidden.add(action.name);
      const selected = state.selected === action.name && hidden.has(action.name) ? null : state.selected;
      return { ...state, hidden, selected };
    }
    case 'isolate':
      return { ...state, isolated: new Set(action.names) };
    case 'showAll':
      return { ...state, hidden: new Set(), isolated: null };
  }
}
