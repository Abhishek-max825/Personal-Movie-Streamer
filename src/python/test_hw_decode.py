import asyncio
from stream_proxy import detect_gpu_encoder

async def main():
    encoder, preset, opts, hw_accel = await detect_gpu_encoder()
    print(f"Encoder: {encoder}")
    print(f"Preset: {preset}")
    print(f"Options: {opts}")
    print(f"HW Accel: {hw_accel}")

if __name__ == "__main__":
    asyncio.run(main())
