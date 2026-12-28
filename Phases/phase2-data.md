# Phase 2 data: getting the 1-minute files

## What you are downloading
A community-shared collection of 1-minute candle files for Nifty 50 stocks, Next 100 mid-cap stocks and 9 Nifty indices, covering 1 Jan 2017 to 31 Dec 2020. It includes the March 2020 crash. The collection credits the Kaggle dataset "stock-market-india" (by hk7797) as its source.

Open the repository in your browser first:
`github.com/ShabbirHasan1/NSE-Data`, then the folder `NSE Minute Data`.

I could not open that folder's listing from my side, so I do not know the exact file names, file sizes or column names. Look at them yourself before downloading anything.

## Steps
1. Open the `NSE Minute Data` folder and look at the file names and sizes.
2. Choose about 15 stocks: a mix of sectors (banks, IT, energy, FMCG, autos, metals), some jumpy and some calm. Skip index files for now.
3. Download those files into `raw-data/` inside Stocky, and add `raw-data/` to `.gitignore`.
   - If the files are small enough, download them one by one from the browser (GitHub's Download raw file button).
   - If you want the whole folder, use a sparse clone, but check the folder size first because it may be very large:
     ```bash
     git clone --depth 1 --filter=blob:none --sparse https://github.com/ShabbirHasan1/NSE-Data.git raw-clone
     cd raw-clone
     git sparse-checkout set "NSE Minute Data"
     ```
4. If the repository route fails, search Kaggle for the dataset "stock-market-india" (you need a free account).
5. Send me two things so Stage 1 matches your files exactly:
   - the list of file names you downloaded
   - the first 3 lines of one file (copy them as text)

## Notes
- Check the licence and use the data for personal learning only. Do not commit the raw files.
- Data from 2017 to 2020 may not be adjusted for splits and bonus issues. Stage 1 skips sessions with suspicious jumps.
- Another collection has ready-made 5-minute files (a Google Drive folder of about 6.5 GB, linked from the repository `sachin-web/NSE-Data`). Its owner says they did not create it, so its origin is unclear. I would use it only if the first route fails.
- Later, you can add recent data from a free broker API (Upstox, Angel One or Fyers) for the stocks you trade, using one more small script.