# Zustand Store Implementation

## Overview

This document describes the Zustand store implementation for the Tauri AI Text Assistant application.

## Files Created

1. **src/store.ts** - Main store implementation
2. **src/store.test.ts** - Comprehensive unit tests
3. **vitest.config.ts** - Test configuration
4. **src/test-setup.ts** - Test setup file

## Store Interface

The `AppStore` interface defines the following state and actions:

### State

- `mode`: `'edit' | 'chat'` - Current application mode
- `inputText`: `string` - User input text
- `responseText`: `string` - AI response text
- `isStreaming`: `boolean` - Whether streaming is in progress
- `error`: `string | null` - Error message if any

### Actions

- `setMode(mode)` - Set the application mode
- `setInputText(text)` - Set the input text
- `setResponseText(text)` - Set the response text (replaces existing)
- `appendResponseText(chunk)` - Append a chunk to the response text
- `setIsStreaming(streaming)` - Set the streaming status
- `setError(error)` - Set or clear error message
- `reset()` - Reset state (clears input, response, streaming, and error)

## Usage Example

```typescript
import { useStore } from './store';

// In a React component
function MyComponent() {
  const { mode, inputText, setInputText } = useStore();
  
  return (
    <div>
      <p>Current mode: {mode}</p>
      <input 
        value={inputText} 
        onChange={(e) => setInputText(e.target.value)} 
      />
    </div>
  );
}

// Outside React components
const currentMode = useStore.getState().mode;
useStore.getState().setMode('edit');
```

## Test Coverage

The store has comprehensive test coverage with 26 unit tests covering:

- Initial state verification
- All action methods (setMode, setInputText, setResponseText, etc.)
- Edge cases (empty strings, multiple updates, etc.)
- Integration scenarios (edit mode workflow, chat mode workflow, streaming, etc.)

All tests pass successfully.

## Requirements Satisfied

This implementation satisfies the following requirements from the design document:

- **需求 4.1**: Mode state management for edit and chat modes
- **需求 4.2**: Input text state management
- **需求 4.5**: Response text clearing on mode switch
- **需求 9.1**: Real-time input text synchronization

## Design Compliance

The implementation follows the design specifications in `design.md`:

- Uses Zustand for lightweight state management
- Implements all specified state properties
- Implements all specified action methods
- Maintains immutability through Zustand's set function
- Provides both hook-based and direct access patterns

## Testing

Run tests with:

```bash
npm run test        # Watch mode
npm run test:run    # Run once
npm run test:ui     # UI mode
```

## Notes

- The store uses Zustand's `create` function with TypeScript for type safety
- The `reset()` function preserves the `mode` state while clearing other fields
- The `appendResponseText` function is optimized for streaming responses
- All state updates are immutable and trigger React re-renders when used with hooks
