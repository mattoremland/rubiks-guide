import { pyraminxMethod } from './pyraminx'
import { twoByTwoMethod } from './twoByTwo'
import { threeByThreeByTwoMethod } from './threeByThreeByTwo'
import { twoByTwoByThreeMethod } from './twoByTwoByThree'
import { threeByThreeMethod } from './threeByThree'
import { fourByFourMethod } from './fourByFour'
import { fiveByFiveMethod } from './fiveByFive'
import { sixBySixMethod } from './sixBySix'

const methods = {
  pyraminx: pyraminxMethod,
  '2x2': twoByTwoMethod,
  '2x2x3': twoByTwoByThreeMethod,
  '3x3x2': threeByThreeByTwoMethod,
  '3x3': threeByThreeMethod,
  '4x4': fourByFourMethod,
  '5x5': fiveByFiveMethod,
  '6x6': sixBySixMethod,
}

export function getMethod(puzzleSlug) {
  return methods[puzzleSlug] || null
}
