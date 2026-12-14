import { useAppSelector } from 'state'
import { EXPORT_PURPOSES_EXTRACTION_ALLOWED_APH_CODES, EXPORT_PURPOSES_EXTRACTION_ENABLED } from '../constants'
import { isFeatureEnabled, parseAphCodes } from 'utils/featureFlags'

const allowedAphCodes = parseAphCodes(EXPORT_PURPOSES_EXTRACTION_ALLOWED_APH_CODES)

const useExportPurposesExtractionEnabled = () => {
  const username = useAppSelector((state) => state.me?.username)
  return isFeatureEnabled(EXPORT_PURPOSES_EXTRACTION_ENABLED, allowedAphCodes, username)
}

export default useExportPurposesExtractionEnabled
