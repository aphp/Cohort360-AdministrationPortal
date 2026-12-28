import React from 'react'
import ReactDOM from 'react-dom/client'
import { createTheme, ThemeProvider, StyledEngineProvider } from '@mui/material'

import App from './App'
import { BACK_API_URL, SENTRY_DSN, SENTRY_ENVIRONMENT, SENTRY_RELEASE, SENTRY_TRACES_SAMPLE_RATE } from './constants'

const theme = createTheme({
  palette: {
    common: {
      black: '#153D8A'
    },
    primary: {
      main: '#0063AF'
    },
    secondary: {
      main: '#ED6D91'
    },
    action: {
      active: '#5BC5F2'
    },
    text: {
      primary: '#153D8A'
    },
    background: {
      default: '#E6F1FD'
    }
  },
  typography: {
    fontFamily: "'Open Sans', sans-serif",
    h1: {
      fontFamily: "'Montserrat', sans-serif",
      fontSize: '28px',
      fontWeight: 'bold'
    },
    h2: {
      fontFamily: "'Montserrat', sans-serif",
      fontSize: '18px',
      fontWeight: 'bold'
    },
    h3: {
      fontFamily: "'Montserrat', sans-serif",
      fontSize: '13px',
      fontWeight: 'bold'
    },
    h4: {
      fontSize: '32px',
      fontWeight: 'bold'
    },
    h5: {
      fontSize: '16px',
      fontWeight: 'bold'
    },
    h6: {
      fontSize: '11px',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      lineHeight: '2.66'
    },
    body1: {
      fontSize: '13px'
    },
    body2: {
      fontSize: '14px'
    },
    button: {
      fontFamily: "'Open Sans', sans-serif",
      fontWeight: 'bold',
      fontSize: '15px',
      textTransform: 'none'
    }
  },
  components: {
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: '18px',
          fontFamily: "'Montserrat', sans-serif",
          color: '#0063AF',
          textTransform: 'none',
          lineHeight: 2
        }
      }
    }
  }
})

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)

root.render(
  <StyledEngineProvider injectFirst>
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>
  </StyledEngineProvider>
)

if (SENTRY_DSN) {
  const config = {
    dsn: SENTRY_DSN,
    environment: SENTRY_ENVIRONMENT,
    release: SENTRY_RELEASE,
    tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE
  }
  import('utils/telemetry')
    .then(({ startTelemetry }) => startTelemetry(config, BACK_API_URL))
    .catch((error) => console.error('Error while starting telemetry', error))
}
