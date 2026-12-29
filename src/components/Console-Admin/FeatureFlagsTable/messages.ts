import { FeatureFlag, FeatureFlagPatch } from 'services/Console-Admin/featureFlagsService'

export type Notify = (severity: 'success' | 'error' | 'info', message: string) => void

export const SAVE_ERROR_MESSAGE =
  "La modification n'a pas pu être enregistrée. La fonctionnalité conserve son état précédent."
export const LIST_ERROR_MESSAGE = "La modification n'a pas pu être enregistrée."
export const EMPTY_LIST_MESSAGE = "Aucun utilisateur n'a accès à cette fonctionnalité pour le moment."
export const NO_SEARCH_RESULT_MESSAGE = 'Aucun utilisateur ne correspond à cette recherche.'
export const SEARCH_ERROR_MESSAGE = "La recherche d'utilisateurs n'a pas pu aboutir."
export const MORE_RESULTS_MESSAGE =
  "D'autres utilisateurs correspondent : affinez la recherche, par exemple avec l'APH."
export const RELOAD_ERROR_MESSAGE = "Les fonctionnalités n'ont pas pu être rechargées."
export const ALREADY_IN_LIST_MESSAGE = 'Cet utilisateur a déjà accès à cette fonctionnalité.'

export const saveSuccessMessage = (flag: FeatureFlag) =>
  `La modification de la fonctionnalité « ${flag.label} » est enregistrée.`

const changeAction = (patch: FeatureFlagPatch): string => {
  if (patch.enabled !== undefined) {
    return patch.enabled ? 'Activer' : 'Désactiver'
  }
  return patch.audience === 'USER_LIST' ? "Réserver à une liste d'utilisateurs" : 'Ouvrir à tous les utilisateurs'
}

export const confirmChangeMessage = (flag: FeatureFlag, patch: FeatureFlagPatch) =>
  `${changeAction(patch)} la fonctionnalité « ${flag.label} » ? ` +
  "Le changement s'applique aux utilisateurs concernés dès leur prochain chargement de page."
