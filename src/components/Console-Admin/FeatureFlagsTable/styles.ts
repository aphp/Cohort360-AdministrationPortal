import { makeStyles } from 'tss-react/mui'

const useStyles = makeStyles()(() => ({
  table: {
    minWidth: 650,
    marginBottom: 51
  },
  tableHead: {
    height: 42,
    backgroundColor: '#D1E2F4',
    textTransform: 'uppercase'
  },
  tableHeadCell: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0063AF',
    padding: '0 20px'
  },
  key: {
    fontFamily: 'monospace',
    color: '#5B5E63',
    whiteSpace: 'nowrap'
  },
  radioGroup: {
    '& .MuiFormControlLabel-label': {
      whiteSpace: 'nowrap'
    }
  },
  usersCell: {
    backgroundColor: '#FAF9F9',
    padding: '16px 40px'
  },
  usersList: {
    maxWidth: 800
  },
  // text, access tag and button side by side: the tag and the button keep their width, the text takes the rest
  userRow: {
    gap: 16,
    '& > .MuiChip-root, & > .MuiButton-root': {
      flexShrink: 0
    }
  }
}))

export default useStyles
