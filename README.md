# NorgesPrisKalkulator

A sophisticated power market analysis tool that models how fixed-price adoption affects electricity markets in Norway.

## Features

### Core Functionality
- **Two-group market model**: Fixed-price vs spot-price households
- **Market equilibrium solver**: Linear supply curve with configurable parameters
- **Price elasticity modeling**: Different responsiveness by consumer group
- **Rebound effect**: Optional surge in fixed-group demand during price spikes
- **Game theory analysis**: Strategic interactions and Nash equilibrium

### User Interface
- **Parameter panel**: Interactive sliders and inputs for all model parameters
- **Overview tab**: KPIs, household cost comparison, period-by-period results
- **Charts tab**: Price vs adoption, cost differences, time series, load duration curves
- **Game theory tab**: Payoff matrix, best response curves, equilibrium analysis
- **Assumptions tab**: Complete model documentation and parameter listing
- **Scenario management**: Save, load, compare, and export scenarios

### Export & Analysis
- **CSV export**: Period data, system summaries, adoption sweeps
- **JSON export**: Full results and scenario sharing
- **Chart visualization**: Interactive charts with Recharts library
- **Validation**: Real-time parameter validation with error reporting

## Technical Architecture

### Models (`src/models/`)
- **MarketModel**: Core equilibrium solver and simulation engine
- **GameTheoryModel**: Strategic analysis and Nash equilibrium computation

### Components (`src/components/`)
- **ParameterPanel**: Input controls with presets and validation
- **OverviewTab**: KPI dashboard and results summary
- **ChartsTab**: Interactive data visualization
- **GameTheoryTab**: Strategic analysis interface
- **AssumptionsTab**: Model documentation
- **ScenarioPanel**: Scenario management and export

### Types (`src/types/`)
- Complete TypeScript interfaces for all data structures
- Market parameters, simulation results, scenarios, game theory results

## Installation & Setup

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation
```bash
# Clone or download the repository
cd NorgesPrisKalkulator

# Install dependencies
npm install

# Start development server
npm start
```

The application will open at `http://localhost:3000`

### Building for Production
```bash
# Create production build
npm run build

# The build folder will contain the optimized production files
```

## Usage Guide

### Basic Workflow
1. **Adjust parameters** in the left panel using sliders and inputs
2. **View results** in the Overview tab for key metrics
3. **Analyze charts** to understand price and cost relationships
4. **Explore game theory** implications of different adoption levels
5. **Save scenarios** for comparison and future reference
6. **Export data** for further analysis or reporting

### Key Parameters

#### Market Structure
- **Adoption Share (s)**: Fraction of households on fixed-price contracts (0-100%)
- **Fixed Price**: Contract price in NOK/kWh
- **Time Horizon**: Number of hours to simulate

#### Demand Parameters
- **Baseline Demand**: Total market demand without price effects (MWh)
- **Price Elasticity**: Responsiveness to price changes
- **Fixed Group Baseline Share**: Consumption level relative to market average
- **Fixed Price Responsiveness**: How much fixed-price households respond to spot prices

#### Supply Parameters
- **Supply Intercept (α)**: Minimum generation cost (NOK/kWh)
- **Supply Slope (β)**: How steeply costs rise with demand

#### Rebound Effect
- **Rebound Threshold**: Price level that triggers increased fixed-group consumption
- **Rebound Factor**: Percentage increase in consumption during high prices

### Presets
- **Conservative Elasticity**: Lower price responsiveness, moderate supply slope
- **Tight Supply**: Steep supply curve, higher baseline costs
- **High Hydro**: Low baseline costs, flat supply curve

## Model Documentation

### Mathematical Framework

The model solves for market equilibrium in each time period:

**Demand Functions:**
- Spot group: `Qs,t(Pt) = (1-s) × [At - Bt × Pt]`
- Fixed group: `Qf,t = s × baseline_share × At × (1 + γ × I{Pt > τ})`

**Supply Function:**
- Linear supply: `Pt = αt + βt × Qt`

**Equilibrium Condition:**
- Supply equals demand: `αt + βt × Qt = Pt` where `Qt = Qs,t + Qf,t`

### Game Theory Analysis

The model analyzes strategic interactions between households choosing contract types:

- **Payoff Matrix**: 2×2 game showing costs under different strategy combinations
- **Best Response**: Optimal choice given others' behavior
- **Nash Equilibrium**: Stable adoption share where no household wants to switch

### Validation Checks

The application validates parameters in real-time:
- Adoption share must be between 0 and 1
- All prices and quantities must be positive
- Elasticity and supply slope must be non-negative
- Time horizon must be positive integer

## Export Formats

### CSV Exports
- **Period Data**: Hourly prices, loads, and market conditions
- **System Summary**: Aggregate metrics and household costs
- **Adoption Sweep**: Results across different adoption levels
- **Time Series**: Period-by-period data for current scenario

### JSON Exports
- **Full Results**: Complete simulation output with metadata
- **Scenarios**: Saved parameter sets with descriptions
- **Shareable URLs**: Encoded parameters for easy sharing

## Development

### Project Structure
```
src/
├── components/          # React UI components
├── models/             # Economic models and solvers
├── types/              # TypeScript type definitions
├── utils/              # Export utilities and helpers
├── App.tsx             # Main application component
├── index.tsx           # Application entry point
└── index.css           # Global styles
```

### Key Technologies
- **React 18** with TypeScript
- **Recharts** for data visualization
- **CSS Grid/Flexbox** for responsive layout
- **Browser APIs** for file export/import

### Testing
```bash
# Run unit tests
npm test

# Run with coverage
npm test -- --coverage
```

## Model Limitations

### Assumptions
- Linear supply and demand functions
- Perfect competition in electricity markets
- No transmission constraints or losses
- Homogeneous households within each group
- Static analysis (no inter-temporal effects)
- No storage or demand shifting

### Limitations
- Simplified representation of real market complexity
- No consideration of renewable intermittency
- Fixed contract terms (no dynamic pricing)
- No network effects or regional differences
- Limited behavioral modeling
- No regulatory or policy constraints

## Use Cases

### Policy Analysis
- Impact of fixed-price contract adoption on market prices
- Distributional effects across household types
- Welfare implications of different market structures

### Market Research
- Strategic analysis for electricity retailers
- Consumer behavior modeling
- Price volatility assessment

### Academic Research
- Game theory applications in energy markets
- Market design and regulation studies
- Behavioral economics in electricity consumption

## Future Enhancements

### Planned Features
- Merit-order supply curve editor
- Welfare metrics (consumer/producer surplus)
- Time-of-use tariff modeling
- Batch scenario analysis
- Historical data calibration wizard

### Technical Improvements
- Real-time collaboration features
- Advanced chart interactions
- Mobile-responsive design
- API integration for market data
- Machine learning parameter optimization

## Contributing

This project welcomes contributions! Key areas for enhancement:

1. **Model Extensions**: Additional demand/supply functions, storage modeling
2. **Visualization**: New chart types, interactive features
3. **Export Features**: Additional formats, automated reporting
4. **Testing**: Unit tests, integration tests, validation scenarios
5. **Documentation**: User guides, API documentation, tutorials

## License

[Add appropriate license information]

## Contact

[Add contact information for support and collaboration]

---

**Version**: 1.0.0 MVP  
**Last Updated**: September 2025  
**Compatibility**: Modern browsers with ES6+ support
