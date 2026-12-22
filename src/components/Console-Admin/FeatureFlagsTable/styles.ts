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
    wordBreak: 'break-all'
  },
  usersCell: {
    backgroundColor: '#FAF9F9',
    padding: '16px 40px'
  },
  usersList: {
    maxWidth: 800
  }
}))

export default useStyles
