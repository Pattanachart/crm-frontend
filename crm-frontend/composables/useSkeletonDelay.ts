export const useSkeletonDelay = (ms = 150) =>
  new Promise(resolve => setTimeout(resolve, ms))
