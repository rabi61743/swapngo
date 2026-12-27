package services

import "github.com/rabi61743/swapngo/backend/internal/models"

var conditionMultipliers = map[models.ItemCondition]float64{
	models.ConditionNew:     1.0,
	models.ConditionLikeNew: 0.85,
	models.ConditionGood:    0.65,
	models.ConditionFair:    0.45,
	models.ConditionWorn:    0.25,
}

var basePrices = map[string]float64{
	"furniture":   100,
	"electronics": 80,
	"appliances":  90,
	"clothing":    30,
	"kitchenware": 40,
	"books":       15,
	"sports":      50,
	"decor":       35,
	"other":       25,
}

func ValidCategory(category string) bool {
	_, ok := basePrices[category]
	return ok
}

func ValidCondition(condition models.ItemCondition) bool {
	_, ok := conditionMultipliers[condition]
	return ok
}

func CalculateCredits(category string, condition models.ItemCondition) float64 {
	base, ok := basePrices[category]
	if !ok {
		base = basePrices["other"]
	}

	multiplier, ok := conditionMultipliers[condition]
	if !ok {
		multiplier = 0.25
	}

	return base * multiplier
}
