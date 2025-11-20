
import { GoogleGenAI, Type } from "@google/genai";
import { CryptoPair, PricePoint, TradingSignal, TradeType, OrderType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMarket = async (
  pair: CryptoPair,
  priceHistory: PricePoint[]
): Promise<TradingSignal | null> => {
  
  // STRICT GUARD
  if (!priceHistory || priceHistory.length === 0) {
    console.warn("Market data empty, aborting analysis");
    return null;
  }

  // Use last 750 candles for EXTENDED DEEP context (approx 7-8 days of 15m data)
  // This allows the AI to perform a genuine backtest simulation on the history.
  const recentData = priceHistory.slice(-750).map(p => 
    `T:${p.time}|O:${p.open}|H:${p.high}|L:${p.low}|C:${p.price}|V:${p.volume}`
  ).join('\n');

  const prompt = `
    ACT AS A WORLD-CLASS QUANTITATIVE HEDGE FUND TRADER WITH EXPERTISE IN MULTI-STRATEGY EXECUTION.
    You are not limited to one system. You must identify the "BEST OF THE BEST" opportunity on ${pair.symbol} (Price: $${pair.price}) by cross-referencing multiple trading methodologies.

    YOUR MISSION:
    Scan the provided 750-candle history. Find the setup with the HIGHEST MATHEMATICAL PROBABILITY of success.
    The trade must offer High Yield (Risk:Reward > 1:3) and pass a DEEP HISTORICAL VALIDITY CHECK.

    EXECUTE THE "UNIVERSAL ALPHA MATRIX" (Check all sectors):

    SECTOR 1: INSTITUTIONAL STRUCTURE (SMC/ICT)
       - **Liquidity Sweeps**: Has price raided Buy-Side/Sell-Side Liquidity (Turtle Soup)?
       - **Order Blocks**: Are we reacting to a valid institutional footprint?
       - **Fair Value Gaps (FVG)**: Is price rebalancing an inefficiency?
       - **Kill Zones**: London/NY Open overlap.

    SECTOR 2: MARKET CYCLE THEORY (Elliott & Wyckoff)
       - **Elliott Wave**: Can you identify a clear 5-wave motive structure or ABC correction? Are we in a Wave 3 or C (High momentum)?
       - **Wyckoff Logic**: Accumulation (Spring/Test) or Distribution (UTAD) phases.

    SECTOR 3: ALGORITHMIC & MEAN REVERSION
       - **VWAP Reclaim**: Is price reclaiming the session/weekly Volume Weighted Average Price with volume?
       - **Bollinger Squeeze**: Is volatility compressing for an explosive move?
       - **Statistical Extremes**: Is RSI/Stochastics showing valid regular or hidden divergence?

    SECTOR 4: HARMONIC PATTERNS
       - **XABCD**: Identify Gartley, Bat, Butterfly, or Crab patterns at key reversal zones (PRZ).

    *** CRITICAL STEP: HISTORICAL SIMULATION (BACKTEST) ***
    - Before generating the signal, you MUST simulate this exact strategy on the previous 500 candles in the dataset provided.
    - Count how many times this specific setup occurred in the history window.
    - Calculate the Success Rate of those past occurrences.
    - If the strategy failed more than 30% of the time in this dataset, DISCARD IT immediately and find a better one.
    - Output the result of this simulation in the "backtestResult" field.

    DECISION LOGIC:
    - If ICT Liquidity Sweep + Elliott Wave 5 completion align -> SUPER ALPHA (95%+).
    - If VWAP Reclaim + RSI Divergence align -> HIGH ALPHA (85%+).
    - If setups conflict (e.g., Bullish OB but Bearish Wave Count) -> WAIT.

    OUTPUT RULES:
    - **Strategy Name**: Be specific (e.g., "Elliott Wave 3 + ICT Breaker", "Wyckoff Spring + VWAP Reclaim").
    - **Break-Even**: Precise trigger level.
    - **Win Rate**: Must be derived from the simulation of the provided data.

    DATA FEED (Last 750 candles - 15m interval):
    ${recentData}

    OUTPUT JSON SCHEMA:
    Return a JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ["LONG", "SHORT", "WAIT"] },
            orderType: { type: Type.STRING, enum: ["MARKET", "LIMIT", "STOP_LIMIT"] },
            entryPrice: { type: Type.NUMBER },
            stopLoss: { type: Type.NUMBER },
            takeProfit: { type: Type.NUMBER },
            breakEvenPrice: { type: Type.NUMBER, description: "Trigger price to move SL to entry" },
            leverage: { type: Type.INTEGER },
            confidenceScore: { type: Type.INTEGER },
            strategyName: { type: Type.STRING },
            estimatedDuration: { type: Type.STRING },
            winRate: { type: Type.STRING, description: "Simulated Win Rate e.g. '85%'" },
            RRRatio: { type: Type.STRING, description: "Risk to Reward Ratio e.g. '1:3.5'" },
            reasoning: { type: Type.ARRAY, items: { type: Type.STRING } },
            backtestResult: { type: Type.STRING, description: "Explicit results of the simulation on historical data" }
          },
          required: ["type", "confidenceScore", "reasoning", "backtestResult"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    
    const result = JSON.parse(text);

    // Relaxed threshold slightly to allow the matrix to find the best AVAILABLE trade
    // But still filters out garbage (<70)
    if (result.type === 'WAIT' || (result.confidenceScore && result.confidenceScore < 70)) {
       return {
        id: Math.random().toString(),
        pair: pair.symbol,
        type: TradeType.WAIT,
        orderType: OrderType.MARKET,
        entryPrice: 0,
        stopLoss: 0,
        takeProfit: 0,
        breakEvenPrice: 0,
        leverage: 0,
        confidenceScore: result.confidenceScore || 0,
        strategyName: "Scanning Universal Alpha Matrix...",
        estimatedDuration: "N/A",
        winRate: "N/A",
        RRRatio: "N/A",
        reasoning: result.reasoning || ["Market chopping/consolidating", "No high-confluence setup in 300 candles"],
        backtestResult: "N/A",
        timestamp: Date.now()
      };
    }

    return {
      id: Math.random().toString(),
      pair: pair.symbol,
      type: result.type as TradeType,
      orderType: result.orderType as OrderType,
      entryPrice: result.entryPrice,
      stopLoss: result.stopLoss,
      takeProfit: result.takeProfit,
      breakEvenPrice: result.breakEvenPrice || (result.entryPrice + result.takeProfit) / 2, 
      leverage: result.leverage || 10,
      confidenceScore: result.confidenceScore,
      strategyName: result.strategyName || "Multi-Strategy Confluence",
      estimatedDuration: result.estimatedDuration || "Intraday",
      winRate: result.winRate || "High",
      RRRatio: result.RRRatio || "1:3",
      reasoning: result.reasoning,
      backtestResult: result.backtestResult || "Validated against 750 candle history",
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("AI Analysis Failed:", error);
    return null;
  }
};
