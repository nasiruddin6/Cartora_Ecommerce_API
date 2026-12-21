// Sample size charts used until vendors can provide their own.
// The first column of every chart is the size a shopper picks.
export const SIZE_CHARTS = {
  clothing: {
    title: 'USA Sizes (inches)',
    columns: ['Size', 'Chest', 'Waist', 'Hips', 'Neck', 'Sleeves'],
    rows: [
      ['XS', '32-34', '26-28', '33-35', '13-13.5', '31-32'],
      ['S', '35-37', '29-31', '36-38', '14-14.5', '32-33'],
      ['M', '38-40', '32-34', '39-41', '15-15.5', '33-34'],
      ['L', '41-43', '35-37', '42-44', '16-16.5', '34-35'],
      ['XL', '44-46', '38-40', '45-47', '17-17.5', '35-36'],
      ['2XL', '47-49', '41-43', '48-50', '18-18.5', '36-37'],
      ['3XL', '50-52', '44-46', '51-53', '19-19.5', '37-38'],
    ],
    tips: [
      ['Chest/Bust', 'Measure around the fullest part of your chest, keeping the tape horizontal.'],
      ['Waist', 'Measure around the narrowest part of your waist, usually just above the belly button.'],
      ['Hips', 'Measure around the fullest part of your hips, keeping the tape horizontal.'],
      ['Neck', 'Measure around the base of your neck, where a shirt collar would sit.'],
      ['Sleeve', 'Measure from the center back of your neck, across the shoulder and down to the wrist bone.'],
    ],
  },
  kids: {
    title: 'Kids’ Sizes (inches)',
    columns: ['Size', 'Height', 'Chest', 'Waist'],
    rows: [
      ['2-3Y', '36-39', '21-22', '20-21'],
      ['4-5Y', '40-44', '22-23', '21-22'],
      ['6-7Y', '45-49', '24-25', '22-23'],
      ['8-9Y', '50-54', '26-27', '23-24'],
      ['10-11Y', '55-58', '28-29', '24-25'],
    ],
    tips: [
      ['Height', 'Measure without shoes, from the top of the head to the floor.'],
      ['Chest', 'Measure around the fullest part of the chest, keeping the tape horizontal.'],
      ['Waist', 'Measure around the natural waistline, with one finger under the tape.'],
    ],
  },
  menShoes: {
    title: 'Men’s Shoe Sizes',
    columns: ['USA', 'Europe'],
    rows: [
      ['US 6', '39'],
      ['US 7', '40'],
      ['US 8', '41'],
      ['US 9', '42'],
      ['US 10', '43'],
      ['US 11', '44'],
      ['US 12', '45'],
      ['US 13', '46'],
    ],
    tips: [
      ['Foot length', 'Stand on paper, mark your heel and longest toe, and measure between the marks.'],
      ['Between sizes', 'Choose the larger size. Europe sizes are approximate.'],
    ],
  },
  womenShoes: {
    title: 'Women’s Shoe Sizes',
    columns: ['USA', 'Europe'],
    rows: [
      ['US 5', '36'],
      ['US 6', '37'],
      ['US 7', '38'],
      ['US 8', '39'],
      ['US 9', '40'],
      ['US 10', '41'],
      ['US 11', '42'],
    ],
    tips: [
      ['Foot length', 'Stand on paper, mark your heel and longest toe, and measure between the marks.'],
      ['Between sizes', 'Choose the larger size. Europe sizes are approximate.'],
    ],
  },
  ring: {
    title: 'Ring Sizes',
    columns: ['USA', 'Inside diameter (mm)'],
    rows: [
      ['US 5', '15.7'],
      ['US 6', '16.5'],
      ['US 7', '17.3'],
      ['US 8', '18.1'],
      ['US 9', '18.9'],
    ],
    tips: [
      ['Use a ring you own', 'Measure straight across the inside of a ring that fits the same finger.'],
      ['Between sizes', 'Choose the larger size, so the ring passes over the knuckle.'],
    ],
  },
}

export const getSizes = (kind) => SIZE_CHARTS[kind]?.rows.map(([size]) => size) ?? []
