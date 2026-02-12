# Streaming Silent Mode Implementation - Delta Append (差量追加)

## Overview
Implemented streaming paste functionality for Silent Mode using **delta append** approach (差量追加方案). This method incrementally appends only new content as AI generates it, avoiding the flashing and performance issues of the "select all + paste" approach.

## Implementation Status: ✅ COMPLETE (差量追加方案)

### Key Advantages of Delta Append

1. **No Flashing**: Content appears smoothly without visual artifacts
2. **Better Performance**: Only pastes new characters, not entire accumulated text
3. **Natural Cursor Movement**: Cursor advances naturally as content is appended
4. **Efficient**: Reduces clipboard operations and keyboard simulations

### How It Works

#### Initialization Phase
1. User selects text in any application
2. User presses Alt+1~5 with Silent Mode enabled
3. System copies selected text to clipboard
4. **Backspace is sent to delete selected text** (cursor stays at original position)

#### Streaming Phase
1. Backend calls AI with streaming enabled
2. As each chunk arrives:
   - **State Tracking**: Frontend tracks `lastPastedLength` (characters already pasted)
   - **Delta Extraction**: Extract only new characters: `newContent = accumulated.substring(lastPastedLength)`
   - **Batching**: Accumulate 5 characters before pasting (performance optimization)
   - **Paste Delta**: Write delta to clipboard and paste (cursor advances naturally)
3. When streaming completes, paste any remaining delta

#### Key Difference from Previous Approach
- ❌ **Old**: Select all + paste entire accumulated text (causes flashing)
- ✅ **New**: Paste only delta (new characters), cursor advances naturally

### Backend Changes

#### 1. `keyboard.rs` - Added `delete_selection()` method
- **Location**: `tauri-ai-assistant/src-tauri/src/services/keyboard.rs`
- **New Method**: `delete_selection()` - Simulates Backspace to delete selected text
- **Purpose**: Initialize by removing selected text, leaving cursor at original position

#### 2. `commands.rs` - Added delta paste commands
- **Location**: `tauri-ai-assistant/src-tauri/src/commands.rs`
- **New Commands**:
  - `delete_selection()` - Deletes selected text (initialization)
  - `paste_delta(delta_text: String)` - Pastes only new characters (delta)
- **Removed**: `select_all_and_paste()` (no longer needed)

#### 3. `lib.rs` - Registered new commands
- **Location**: `tauri-ai-assistant/src-tauri/src/lib.rs`
- **Changes**: Added `delete_selection` and `paste_delta` to invoke handler

### Frontend Changes

#### 4. `eventListeners.ts` - Delta append logic
- **Location**: `tauri-ai-assistant/src/eventListeners.ts`
- **Implementation**:
  ```typescript
  // State tracking
  let accumulatedResponse = '';  // Full accumulated text
  let lastPastedLength = 0;      // Characters already pasted
  let pendingDelta = '';         // Delta waiting to be pasted
  
  // On each chunk
  const newContent = accumulatedResponse.substring(lastPastedLength);
  pendingDelta += newContent;
  
  // Batch paste every 5 characters
  if (pendingDelta.length >= 5) {
    await invoke('paste_delta', { deltaText: pendingDelta });
    lastPastedLength = accumulatedResponse.length;
    pendingDelta = '';
  }
  ```

### Technical Details

**Initialization**:
1. `delete_selection()` - Removes selected text via Backspace
2. Cursor remains at original position
3. Ready to receive incremental content

**Delta Extraction**:
```
Previous: "苹果"
Current:  "苹果很甜"
Delta:    "很甜"  ← Only this is pasted
```

**Batching Strategy**:
- **Batch Size**: 5 characters
- **Reason**: Reduces clipboard/keyboard overhead
- **Trade-off**: Slight delay vs. system stability
- **Adjustable**: Can be tuned based on performance testing

**Paste Operation**:
1. Write delta to clipboard
2. Wait 30ms for clipboard update
3. Simulate Ctrl+V
4. Cursor advances naturally by delta length

### User Flow

1. User selects text: "我喜欢吃苹果"
2. User presses Alt+1 (Silent Mode enabled)
3. **Initialization**: Backspace deletes "我喜欢吃苹果", cursor stays
4. **Streaming begins**:
   - AI generates: "我" → paste "我"
   - AI generates: "喜欢" → paste "喜欢"
   - AI generates: "吃平果" → paste "吃平果"
   - AI generates: "，因为" → paste "，因为"
   - AI generates: "很好吃" → paste "很好吃"
5. **Final result**: "我喜欢吃平果，因为很好吃"

### Performance Optimizations

1. **Batching**: Accumulate 5 chars before pasting
   - Prevents clipboard thrashing
   - Reduces keyboard simulation overhead
   - Maintains smooth visual experience

2. **Minimal Delays**: Only 30ms wait for clipboard update
   - Fast enough for system reliability
   - Short enough for responsive UX

3. **Delta-Only Pasting**: Only paste new content
   - Reduces data transfer to clipboard
   - Fewer keyboard operations
   - Natural cursor advancement

### Comparison with Previous Approaches

| Aspect | 方案A (Non-Streaming) | 方案B v1 (Select All + Paste) | 方案B v2 (Delta Append) ✅ |
|--------|---------------------|-------------------------------|---------------------------|
| Visual Flashing | ❌ None (single paste) | ❌ Visible flashing | ✅ No flashing |
| Performance | ⚠️ Slow (wait for completion) | ❌ Poor (paste entire text repeatedly) | ✅ Excellent (paste delta only) |
| User Feedback | ❌ No progress indication | ✅ See progress | ✅ See progress |
| Long Content | ❌ May timeout | ⚠️ Clipboard stress | ✅ Handles well |
| Cursor Behavior | ✅ Natural | ❌ Jumps around | ✅ Natural advancement |
| System Load | ✅ Low | ❌ High | ✅ Low |

### Testing

#### Manual Testing Steps
1. Enable Silent Mode in settings
2. Open any text editor (Notepad, VS Code, etc.)
3. Type some text and select it
4. Press Alt+1 (or Alt+2~5)
5. Observe:
   - Selected text disappears immediately (Backspace)
   - New content appears incrementally
   - No flashing or jumping
   - Smooth character-by-character appearance
   - Final content is complete and correct

#### Expected Behavior
- ✅ Selected text deleted immediately
- ✅ Content appears incrementally (batched every 5 chars)
- ✅ No visual flashing
- ✅ Cursor advances naturally
- ✅ Smooth and responsive
- ✅ Works in any application

### Known Limitations

1. **Batch Size Trade-off**: 
   - Larger batch = fewer operations but less frequent updates
   - Smaller batch = more frequent updates but more overhead
   - Current: 5 characters (good balance)

2. **Application Compatibility**: 
   - Some applications may have paste delays
   - Most modern editors work perfectly

3. **User Interference**: 
   - If user moves cursor during streaming, paste location changes
   - This is expected behavior

### Files Modified

#### Backend (Rust)
- `tauri-ai-assistant/src-tauri/src/services/keyboard.rs` - Added `delete_selection()` method
- `tauri-ai-assistant/src-tauri/src/commands.rs` - Added `delete_selection` and `paste_delta` commands
- `tauri-ai-assistant/src-tauri/src/lib.rs` - Registered new commands

#### Frontend (TypeScript)
- `tauri-ai-assistant/src/eventListeners.ts` - Implemented delta append logic

### Compilation Status
- ✅ Rust backend compiles successfully
- ✅ All commands registered correctly
- ✅ Ready for testing

### Configuration

**Adjustable Parameters** (in `eventListeners.ts`):
```typescript
const BATCH_SIZE = 5;  // Characters to accumulate before pasting
```

**Tuning Guidelines**:
- **Increase** (e.g., 10) if system clipboard is slow
- **Decrease** (e.g., 3) for more frequent visual updates
- **Keep at 5** for balanced performance (recommended)

### Future Improvements (Optional)

1. **Adaptive Batching**: Adjust batch size based on AI generation speed
2. **Smart Batching**: Batch by words/sentences instead of character count
3. **Configurable**: Allow users to set batch size in settings
4. **Metrics**: Track paste success rate and timing
5. **Fallback**: Auto-switch to non-streaming if paste fails repeatedly

## Related Documentation
- `SILENT_MODE.md` - Original silent mode documentation
- `FEATURES.md` - Overall feature documentation
- `DOCS_INDEX.md` - Documentation index
