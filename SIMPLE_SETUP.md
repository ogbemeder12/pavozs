# Simplified AI Interior Design Setup

This application now uses only **Replicate** for AI design generation and **OpenAI** for descriptions.

## API Configuration

### Required APIs

1. **Replicate API** - For AI design generation
   - API Key: `your-replicate-api-key-here`
   - Used for: Depth map generation and styled image creation

2. **OpenAI API** - For AI descriptions
   - API Key: `your-openai-api-key-here`
   - Used for: Generating design descriptions

3. **ImgBB API** (Optional) - For image hosting
   - API Key: `your-imgbb-api-key-here`
   - Used for: Uploading images to get public URLs

## Environment Variables

Create a `.env` file in your project root:

```env
# Required APIs
VITE_REPLICATE_API_KEY=your-replicate-api-key-here
VITE_OPENAI_API_KEY=your-openai-api-key-here

# Optional APIs
VITE_IMGBB_API_KEY=your-imgbb-api-key-here
```

## How It Works

1. **Image Upload** → ImgBB (optional) → Returns public URL
2. **Depth Map** → Replicate ZoeDepth → Returns depth map
3. **Styled Image** → Replicate Stable Diffusion → Returns styled image
4. **AI Description** → OpenAI GPT-3.5 → Returns description

## Models Used

### Replicate Models
- **Depth Map**: `isl-org/zoe-depth` - Generates 3D depth maps
- **Styled Image**: `stability-ai/stable-diffusion` - Creates styled interior designs

### OpenAI Models
- **Description**: `gpt-3.5-turbo` - Generates design descriptions

## Benefits of Simplified Setup

- **Faster Processing**: No fallback mechanisms to slow down
- **Better Reliability**: Replicate has higher uptime
- **Simpler Code**: Easier to maintain and debug
- **Cost Effective**: Predictable pricing

## Testing

1. Start development server: `npm run dev`
2. Upload a room photo
3. Select a design style
4. Answer lifestyle questions
5. Watch the Replicate processing in action

## Error Handling

- If Replicate fails → Application shows error (no fallback)
- If OpenAI fails → Application shows error (no fallback)
- Clear error messages help identify issues

## Cost Estimation

Per design generation:
- **Replicate**: ~$0.05-0.15 (depth map + styled image)
- **OpenAI**: ~$0.01 (description)
- **ImgBB**: Free (within limits)

**Total**: ~$0.06-0.16 per design

## Troubleshooting

### Common Issues
1. **401 Unauthorized**: Check API keys are correct
2. **Model Not Found**: Replicate models are hardcoded and should work
3. **Timeout**: Processing can take 30-60 seconds
4. **Rate Limits**: Check your account usage

### Debug Information
The application logs detailed information to the browser console:
- API key availability
- Processing steps
- Error details
- Replicate prediction IDs 